<?php
/**
 * SureCookie Analytics — BSF Analytics Integration
 *
 * @package SureCookie\Admin
 * @since 0.0.1-beta.1
 */

namespace SureCookie\Admin;

use SureCookie\Inc\Functions\Helper;
use SureCookie\Inc\Functions\Settings;
use SureCookie\Inc\Traits\GetInstance;

defined( 'ABSPATH' ) || exit;

/**
 * Analytics class.
 *
 * Handles BSF Analytics integration: event tracking, stats payload, and KPI collection.
 *
 * @since 0.0.1-beta.1
 */
class Analytics {
	use GetInstance;

	/**
	 * Events tracker.
	 *
	 * @var \BSF_Analytics_Events|null
	 */
	private static $events_tracker = null;

	/**
	 * Constructor.
	 *
	 * @since 0.0.1-beta.1
	 */
	public function __construct() {
		// Stats payload filter.
		add_filter( 'bsf_core_stats', [ $this, 'add_analytics_data' ] );

		// Only run analytics in admin context.
		if ( ! is_admin() ) {
			return;
		}

		// Load Astra Notices for opt-in UI.
		if ( ! class_exists( 'BSF_Admin_Notices' ) ) {
			require_once SURECOOKIE_DIR . 'inc/lib/astra-notices/class-bsf-admin-notices.php';
		}

		add_filter(
			'uds_survey_allowed_screens',
			static function () {
				return [ 'plugins' ];
			}
		);

		// Load BSF Analytics library.
		if ( ! class_exists( 'BSF_Analytics_Loader' ) ) {
			require_once SURECOOKIE_DIR . 'inc/lib/bsf-analytics/class-bsf-analytics-loader.php';
		}

		if ( ! class_exists( 'BSF_Analytics_Loader' ) ) {
			return;
		}

		/** @var \BSF_Analytics_Loader $loader */
		$loader = \BSF_Analytics_Loader::get_instance();
		// Upstream docblock types $data as string, but the implementation pushes it onto an array of entity configs — see class-bsf-analytics-loader.php::set_entity().
		$loader->set_entity(
			[ // @phpstan-ignore argument.type
				'surecookie' => [
					'product_name'        => 'SureCookie',
					'path'                => SURECOOKIE_DIR . 'inc/lib/bsf-analytics',
					'author'              => 'Brainstorm Force',
					'time_to_display'     => '+24 hours',
					// IMPORTANT: Must be array of arrays — library iterates and passes each to show_feedback_form().
					'deactivation_survey' => [
						[
							'id'                => 'deactivation-survey-surecookie',
							'popup_logo'        => SURECOOKIE_URL . 'assets/images/surecookie--brand-colored.svg',
							'plugin_slug'       => 'surecookie',
							'popup_title'       => 'Quick Feedback',
							'support_url'       => Helper::get_marketing_link( 'contact/', 'deactivation_survey_support' ),
							'popup_description' => 'If you have a moment, please share why you are deactivating SureCookie:',
							'show_on_screens'   => [ 'plugins' ],
							'plugin_version'    => SURECOOKIE_VERSION,
						],
					],
				],
			]
		);

		// Detect version change vs `surecookie_saved_version` (owned by Maintenance).
		// Runs before the daily throttle gate so an update is never missed between checks.
		// Note: on frontend-first upgrades or BSF_Analytics_Events load failure, the
		// `plugin_updated` event may be skipped — accepted tradeoff for key consolidation.
		$saved_version = get_option( 'surecookie_saved_version', '' );
		if ( ! empty( $saved_version ) && $saved_version !== SURECOOKIE_VERSION ) {
			delete_transient( 'surecookie_state_events_checked' );
		}

		// State-based events — throttled to once per day.
		// IMPORTANT: Transient is set INSIDE detect_state_events() after confirming
		// BSF_Analytics_Events class is loaded. If class isn't ready, it retries next load.
		if ( get_transient( 'surecookie_state_events_checked' ) === false ) {
			$this->detect_state_events();
		}
	}

	// ============================================
	// Event Tracker
	// ============================================

	/**
	 * Get shared event tracker instance.
	 *
	 * @since 0.0.1-beta.1
	 * @return \BSF_Analytics_Events|null
	 */
	public static function events() {
		if ( ! class_exists( 'BSF_Analytics_Events' ) ) {
			require_once SURECOOKIE_DIR . 'inc/lib/bsf-analytics/class-bsf-analytics-events.php';
		}

		if ( self::$events_tracker === null ) {
			self::$events_tracker = new \BSF_Analytics_Events( 'surecookie' );
		}

		return self::$events_tracker;
	}

	// ============================================
	// Stats Payload
	// ============================================

	/**
	 * Add SureCookie analytics data to the BSF core stats payload.
	 *
	 * @param array<string, mixed> $stats_data Existing stats data.
	 * @return array<string, mixed> Modified stats data.
	 * @since 0.0.1-beta.1
	 */
	public function add_analytics_data( $stats_data ) {
		$events = self::events();

		$stats_data['plugin_data']['surecookie'] = [
			'free_version'  => SURECOOKIE_VERSION,
			'site_language' => get_locale(),

			// One-time events (flushed from pending queue).
			'events_record' => $events ? $events->flush_pending() : [],

			// Daily KPIs (last 2 days).
			'kpi_records'   => $this->get_kpi_tracking_data(),

			// Get some total important data.
			'total_scans'   => $this->get_total_scans(),
			'total_logs'    => (int) Settings::get( 'total_logs' ),
		];

		return $stats_data;
	}

	// ============================================
	// State Event Detection
	// ============================================

	/**
	 * Detect and queue state-based events on admin page load.
	 *
	 * Runs on every admin load but throttled by a daily transient.
	 * BSF_Analytics_Events dedup prevents duplicate tracking.
	 *
	 * @since 0.0.1-beta.1
	 * @return void
	 */
	private function detect_state_events(): void {
		$events = self::events();

		if ( $events === null ) {
			// BSF_Analytics_Events class not loaded — do NOT set transient; retry next load.
			return;
		}

		// Class is available — set throttle transient so we don't re-run for 24h.
		set_transient( 'surecookie_state_events_checked', 1, DAY_IN_SECONDS );

		// ── 1. plugin_activated ──────────────────────────────────────────
		$install_time = get_option( 'surecookie_usage_installed_time', 0 );
		if ( ! $install_time ) {
			update_option( 'surecookie_usage_installed_time', time(), false );
		}

		$bsf_referrers = get_option( 'bsf_product_referers', [] );
		$source        = ! empty( $bsf_referrers['surecookie'] )
			? sanitize_text_field( $bsf_referrers['surecookie'] )
			: 'self';

		$events->track( 'plugin_activated', SURECOOKIE_VERSION, [ 'source' => $source ] );

		// ── 2. plugin_updated ────────────────────────────────────────────
		// Read `surecookie_saved_version` (owned by Maintenance::init). On an admin
		// request, Analytics runs on `plugins_loaded` p10 and Maintenance on
		// `admin_init`, so the value read here is the pre-upgrade version.
		$saved_version = get_option( 'surecookie_saved_version', '' );
		if ( $saved_version !== SURECOOKIE_VERSION && ! empty( $saved_version ) ) {
			$events->flush_pushed( [ 'plugin_updated' ] );
			$events->track(
				'plugin_updated',
				SURECOOKIE_VERSION,
				[ 'from_version' => $saved_version ]
			);
		}

		// ── 3. onboarding_completed ──────────────────────────────────────
		if ( get_option( SURECOOKIE_ONBOARDING_COMPLETED_OPTION, false ) ) {
			$events->track( 'onboarding_completed', SURECOOKIE_VERSION );
		}

		// ── 4. onboarding_skipped ────────────────────────────────────────
		// Fires when onboarding has not been completed after 3+ days since install.
		$days_since_install = $this->get_days_since_install();
		if ( ! get_option( SURECOOKIE_ONBOARDING_COMPLETED_OPTION, false ) && $days_since_install >= 3 ) {
			$events->track(
				'onboarding_skipped',
				SURECOOKIE_VERSION,
				[ 'days_since_install' => (string) $days_since_install ]
			);
		}

		// ── 5. banner_configured ─────────────────────────────────────────
		// Fires when admin settings have been explicitly saved at least once.
		if ( get_option( SURECOOKIE_SETTINGS_OPTION ) !== false ) {
			$events->track(
				'banner_configured',
				SURECOOKIE_VERSION,
				[ 'days_since_install' => (string) $days_since_install ]
			);
		}

		// ── 6. script_blocking_enabled ───────────────────────────────────
		if ( (bool) Settings::get( 'script_blocking_enabled' ) ) {
			$events->track( 'script_blocking_enabled', 'enabled' );
		}

		// ── 7. content_blocking_enabled ──────────────────────────────────
		if ( (bool) Settings::get( 'content_blocking_enabled' ) ) {
			$events->track( 'content_blocking_enabled', 'enabled' );
		}

		// ── 8. geo_targeting_configured ──────────────────────────────────
		// Fires when at least one geographic compliance law (GDPR/CCPA/LGPD) is configured.
		$geo_laws = Settings::get( 'geo_laws' );
		if ( ! empty( $geo_laws ) && is_array( $geo_laws ) ) {
			$law_ids = implode( ',', array_keys( $geo_laws ) );
			$events->track(
				'geo_targeting_configured',
				$law_ids,
				[ 'law_count' => (string) count( $geo_laws ) ]
			);
		}

		// ── 9. first_scan_started ────────────────────────────────────────
		if ( get_option( 'surecookie_first_scan_started_flag', false ) ) {
			$pages_count = (int) get_option( 'surecookie_first_scan_pages_count', 0 );
			$events->track(
				'first_scan_started',
				SURECOOKIE_VERSION,
				[ 'pages_count' => (string) $pages_count ]
			);
		}

		// ── 10. first_scan_completed (ACTIVATION EVENT) ──────────────────
		if ( get_option( 'surecookie_first_scan_completed_flag', false ) ) {
			$pages_scanned = (int) get_option( 'surecookie_first_scan_pages_scanned', 0 );
			$events->track(
				'first_scan_completed',
				SURECOOKIE_VERSION,
				[
					'days_since_install' => (string) $days_since_install,
					'pages_scanned'      => (string) $pages_scanned,
				]
			);
		}

		// ── 11. first_consent_recorded ───────────────────────────────────
		// Fires when the first real visitor consent is stored in the database.
		$first_consent = Settings::get( 'total_logs' );
		if ( $first_consent > 0 ) {
			$events->track(
				'first_consent_recorded',
				SURECOOKIE_VERSION,
				[ 'days_since_install' => (string) $days_since_install ]
			);
		}

		// ── 12. consent_logging_enabled ──────────────────────────────────
		if ( (bool) Settings::get( 'consent_logging_enabled' ) ) {
			$events->track( 'consent_logging_enabled', 'enabled' );
		}

		// ── 13. first_custom_cookie_added ────────────────────────────────
		// Fires when the user has manually added at least one custom cookie.
		$custom_cookies = Settings::get( 'custom_cookies' );
		if ( ! empty( $custom_cookies ) && is_array( $custom_cookies ) ) {
			$events->track(
				'first_custom_cookie_added',
				(string) count( $custom_cookies )
			);
		}

		// ── 14. upgrade_banner_dismissed ─────────────────────────────────
		// Fires when the user has dismissed the pro upgrade banner nudge.
		$nudges = get_option( SURECOOKIE_NUDGES, [] );
		if ( ! empty( $nudges['upgrade_banner'] ) && empty( $nudges['upgrade_banner']['display'] ) ) {
			$events->track(
				'upgrade_banner_dismissed',
				(string) ( $nudges['upgrade_banner']['count'] ?? 1 )
			);
		}
	}

	// ============================================
	// KPI Tracking
	// ============================================

	/**
	 * Get KPI tracking data for the last 2 days (excluding today).
	 *
	 * @since 0.0.1-beta.1
	 * @return array<string, array<string, array<string, int>>> KPI records keyed by date.
	 */
	private function get_kpi_tracking_data(): array {
		$kpi_records = [];

		for ( $i = 1; $i <= 2; $i++ ) {
			$date = wp_date( 'Y-m-d', strtotime( "-{$i} days" ) );

			if ( ! $date ) {
				continue;
			}

			$kpi_records[ $date ] = [
				'numeric_values' => [
					'consent_logs' => $this->get_daily_consent_log_count( $date ),
				],
			];
		}

		return $kpi_records;
	}

	/**
	 * Get daily consent log entry count for a specific date.
	 *
	 * @param string $date Date in Y-m-d format.
	 * @since 0.0.1-beta.1
	 * @return int Count of consent log entries for that date.
	 */
	private function get_daily_consent_log_count( string $date ): int {
		global $wpdb;

		$table = $wpdb->prefix . SURECOOKIE_CONSENT_LOG_DB;

		return (int) $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$wpdb->prepare(
				"SELECT COUNT(*) FROM {$table} WHERE DATE(timestamp) = %s", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$date
			)
		);
	}

	// ============================================
	// Helpers
	// ============================================

	/**
	 * Get number of days since plugin installation.
	 *
	 * @since 0.0.1-beta.1
	 * @return int Days since install (0 if unknown).
	 */
	private function get_days_since_install(): int {
		$install_time = (int) get_option( 'surecookie_usage_installed_time', 0 );

		if ( $install_time <= 0 ) {
			return 0;
		}

		return (int) floor( ( time() - $install_time ) / DAY_IN_SECONDS );
	}

	/**
	 * Get total scans from the database.
	 *
	 * @since 0.0.1-beta.1
	 * @return int Total number of scans.
	 */
	private function get_total_scans(): int {
		$option = get_option(
			SURECOOKIE_SCANNED_DETAILS_OPTION,
			[
				'total_scans' => 0,
			]
		);

		return isset( $option['total_scans'] ) ? (int) $option['total_scans'] : 0;
	}
}
