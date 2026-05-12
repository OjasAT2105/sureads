<?php
/**
 * Scanner trigger functionality for SureCookie plugin.
 *
 * Handles manual triggering of site scanning from the dashboard.
 * Integrates with SureCookie SaaS API for cookie scanning.
 *
 * @since 0.0.1
 * @package SureCookie
 */

namespace SureCookie\Inc\Modules\SiteScanner;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

use SureCookie\Inc\Functions\Settings;
use SureCookie\Inc\Traits\GetInstance;
use SureCookie\Inc\Utils\Logger;

/**
 * Cron
 *
 * Handles site scanning triggers (user-initiated only).
 *
 * @since 0.0.1
 */
class Cron {
	use GetInstance;

	/**
	 * Action hook name for site scanning.
	 *
	 * @since 0.0.1
	 */
	public const START_SITE_SCANNING = 'surecookie_start_site_scanning';

	/**
	 * Constructor
	 *
	 * @since 0.0.1
	 * @return void
	 */
	public function __construct() {
		add_action( self::START_SITE_SCANNING, [ $this, 'start_site_scanning' ] );

		// Initialize SaaS Client for polling functionality.
		SaasClient::get_instance();
	}

	/**
	 * Start site scanning process.
	 *
	 * Triggered manually from dashboard when user clicks scan button.
	 * Uses SaaS API for actual cookie scanning.
	 *
	 * @since 0.0.1
	 * @return void
	 */
	public function start_site_scanning(): void {
		Logger::get_instance()->save_log( __( 'Starting site scan (triggered by user).', 'surecookie' ) );

		// Get pages to scan.
		$pages_to_scan = $this->get_pages_urls_to_scan();

		if ( empty( $pages_to_scan ) ) {
			Logger::get_instance()->save_log( __( 'No pages selected for scanning.', 'surecookie' ) );
			return;
		}

		// Limit pages based on plan.
		$max_pages     = Utils::get_max_scan_pages();
		$pages_to_scan = array_slice( $pages_to_scan, 0, $max_pages );

		// Log plan and pages info.
		$plan        = Utils::get_plan();
		$pages_count = count( $pages_to_scan );
		Logger::get_instance()->save_log( sprintf( /* translators: %s: Plan name */ __( 'Plan: %s.', 'surecookie' ), ucfirst( $plan ) ) );
		Logger::get_instance()->save_log( sprintf( /* translators: %d: Number of pages */ __( 'Pages selected: %d.', 'surecookie' ), $pages_count ) );
		Logger::get_instance()->save_log( '' ); // Blank line.
		Logger::get_instance()->save_log( __( 'Sending scan request…', 'surecookie' ) );

		$saas_client = SaasClient::get_instance();

		// Check if scan already in progress.
		if ( $saas_client->is_scan_in_progress() ) {
			Logger::get_instance()->save_log( __( 'Scan already in progress. Skipping.', 'surecookie' ) );
			return;
		}

		// Start scan via SaaS API.
		$result = $saas_client->start_scan( $pages_to_scan );

		if ( $result['success'] ) {
			Logger::get_instance()->save_log( __( 'Scan started successfully.', 'surecookie' ) );
			Logger::get_instance()->save_log( sprintf( /* translators: %s: Group ID */ __( 'Group ID: %s', 'surecookie' ), $result['group_id'] ?? '' ) );
			Logger::get_instance()->save_log( '' ); // Blank line.
			Logger::get_instance()->save_log( __( 'Checking scan progress…', 'surecookie' ) );

			// Analytics: flag first scan started for state detection on next admin load.
			if ( ! get_option( 'surecookie_first_scan_started_flag', false ) ) {
				update_option( 'surecookie_first_scan_started_flag', true, false );
				update_option( 'surecookie_first_scan_pages_count', $pages_count, false );
			}
		} else {
			Logger::get_instance()->save_log( 'Scanning status: ' . $result['message'] );
		}
	}

	/**
	 * Get current scan status.
	 *
	 * @since 0.0.1
	 * @return array<string, mixed> Scan status data.
	 */
	public function get_scan_status(): array {
		$saas_client = SaasClient::get_instance();
		$active_scan = $saas_client->get_active_scan();

		if ( empty( $active_scan ) ) {
			return [
				'in_progress' => false,
				'status'      => 'idle',
				'message'     => __( 'No active scan.', 'surecookie' ),
			];
		}

		$elapsed = time() - ( $active_scan['started_at'] ?? time() );

		return [
			'in_progress'                 => true,
			'status'                      => $active_scan['status'] ?? 'unknown',
			'group_id'                    => $active_scan['group_id'] ?? '',
			'pages_count'                 => $active_scan['pages_count'] ?? 0,
			'elapsed'                     => $elapsed,
			'poll_attempts'               => $active_scan['poll_attempts'] ?? 0,
			'progress'                    => $active_scan['progress'] ?? null,
			'error_details'               => $active_scan['error_details'] ?? [],
			'estimated_remaining_seconds' => $active_scan['estimated_remaining_seconds'] ?? null,
			'seconds_since_last_progress' => time() - ( $active_scan['last_progress_change_at'] ?? ( $active_scan['started_at'] ?? time() ) ),
			'message'                     => __( 'Scan in progress...', 'surecookie' ),
		];
	}

	/**
	 * Cancel the current scan.
	 *
	 * @since 0.0.1
	 * @return bool True if cancelled, false if no scan was active.
	 */
	public function cancel_scan(): bool {
		$saas_client = SaasClient::get_instance();

		if ( ! $saas_client->is_scan_in_progress() ) {
			return false;
		}

		// Cleanup local state.
		$saas_client->cleanup_active_scan();

		Logger::get_instance()->log( __( 'Scan cancelled by user.', 'surecookie' ) );

		return true;
	}

	/**
	 * Get page URLs to scan based on user selection.
	 *
	 * @since 0.0.1
	 * @return array<int, string> Array of page URLs.
	 */
	public function get_pages_urls_to_scan(): array {
		$scan_pages = Settings::get( 'scan_pages' );

		if ( ! is_array( $scan_pages ) || empty( $scan_pages ) ) {
			return [];
		}

		$urls = [];

		foreach ( $scan_pages as $page ) {
			if ( empty( $page['value'] ) ) {
				continue;
			}

			$post_id = absint( $page['value'] );

			if ( $post_id <= 0 ) {
				continue;
			}

			$post = get_post( $post_id );

			if ( ! $post || $post->post_status !== 'publish' ) {
				continue;
			}

			$permalink = get_permalink( $post_id );

			if ( $permalink ) {
				$urls[] = $permalink;
			}
		}

		/**
		 * Filter the page URLs to scan.
		 *
		 * @since 0.0.1
		 * @param array<int, string> $urls Array of page URLs.
		 */
		return apply_filters( 'surecookie_scanner_page_urls_to_scan', $urls );
	}
}
