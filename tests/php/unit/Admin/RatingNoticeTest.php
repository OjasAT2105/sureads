<?php
/**
 * Tests for SureCookie\Admin\Rating_Notice
 *
 * Covers the decision logic that gates `display_notice()`:
 *  - capability check,
 *  - `surecookie_show_rating_notice` filter,
 *  - absence of the first-successful-scan timestamp flag,
 *  - the happy path: flag set → `BSF_Admin_Notices::add_notice()` is invoked with
 *    the expected id, capability, and 2-week repeat interval.
 *
 * A lightweight `BSF_Admin_Notices` stub class is defined below (outside the
 * test class) so `class_exists( 'BSF_Admin_Notices' )` in Rating_Notice
 * short-circuits before the real library file is required. The stub records
 * every `add_notice()` call into `BSF_Admin_Notices::$recorded` so tests can
 * assert behavior without parsing HTML.
 *
 * @package SureCookie\Tests\Unit\Admin
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Admin\Rating_Notice;

if ( ! class_exists( 'BSF_Admin_Notices' ) ) {
	/**
	 * Minimal test-only stub. Records calls; does nothing else.
	 */
	class BSF_Admin_Notices { // phpcs:ignore Generic.Files.OneObjectStructurePerFile.MultipleFound

		/**
		 * Record of notice arrays passed to add_notice() during a test run.
		 *
		 * @var array<int, array<string, mixed>>
		 */
		public static array $recorded = [];

		/**
		 * @param array<string, mixed> $args Notice args.
		 */
		public static function add_notice( array $args ): void {
			self::$recorded[] = $args;
		}
	}
}

/**
 * RatingNoticeTest
 */
class RatingNoticeTest extends TestCase {

	/**
	 * Singleton under test.
	 *
	 * @var Rating_Notice
	 */
	private Rating_Notice $notice;

	/**
	 * Reset all shared state before each test.
	 */
	protected function setUp(): void {
		$this->notice = Rating_Notice::get_instance();

		$GLOBALS['__wp_options_store'] = [];
		\BSF_Admin_Notices::$recorded      = [];

		// Default: allow capability + enable filter.
		$GLOBALS['__wp_current_user_can_return'] = true;
		remove_all_filters_stub();
	}

	/**
	 * Clean globals so other test classes aren't affected.
	 */
	protected function tearDown(): void {
		unset( $GLOBALS['__wp_current_user_can_return'] );
		remove_all_filters_stub();
		\BSF_Admin_Notices::$recorded = [];
	}

	// -----------------------------------------------------------------------
	// Capability gate
	// -----------------------------------------------------------------------

	public function test_display_notice_skips_when_user_lacks_capability(): void {
		$GLOBALS['__wp_current_user_can_return'] = false;
		update_option( SURECOOKIE_FIRST_SUCCESSFUL_SCAN_OPTION, time() );

		$this->notice->display_notice();

		$this->assertSame( [], \BSF_Admin_Notices::$recorded );
	}

	// -----------------------------------------------------------------------
	// Filter gate
	// -----------------------------------------------------------------------

	public function test_display_notice_skips_when_filter_disables_it(): void {
		update_option( SURECOOKIE_FIRST_SUCCESSFUL_SCAN_OPTION, time() );
		add_filter_stub( 'surecookie_show_rating_notice', false );

		$this->notice->display_notice();

		$this->assertSame( [], \BSF_Admin_Notices::$recorded );
	}

	// -----------------------------------------------------------------------
	// Milestone-flag gate
	// -----------------------------------------------------------------------

	public function test_display_notice_skips_when_first_scan_flag_absent(): void {
		// Deliberately do NOT set the flag.
		$this->notice->display_notice();

		$this->assertSame( [], \BSF_Admin_Notices::$recorded );
	}

	public function test_display_notice_skips_when_first_scan_flag_is_zero(): void {
		update_option( SURECOOKIE_FIRST_SUCCESSFUL_SCAN_OPTION, 0 );

		$this->notice->display_notice();

		$this->assertSame( [], \BSF_Admin_Notices::$recorded );
	}

	// -----------------------------------------------------------------------
	// Happy path
	// -----------------------------------------------------------------------

	public function test_display_notice_registers_when_flag_is_set(): void {
		update_option( SURECOOKIE_FIRST_SUCCESSFUL_SCAN_OPTION, 1700000000 );

		$this->notice->display_notice();

		$this->assertCount( 1, \BSF_Admin_Notices::$recorded );

		$args = \BSF_Admin_Notices::$recorded[0];
		$this->assertSame( 'surecookie-rating-notice', $args['id'] );
		$this->assertSame( SURECOOKIE_CAPABILITY, $args['capability'] );
		$this->assertSame( 2 * WEEK_IN_SECONDS, $args['repeat-notice-after'] );
		$this->assertTrue( $args['display-with-other-notices'] );
		$this->assertNotEmpty( $args['message'] );
	}

	public function test_notice_message_contains_all_three_ctas_and_review_url(): void {
		update_option( SURECOOKIE_FIRST_SUCCESSFUL_SCAN_OPTION, 1700000000 );

		$this->notice->display_notice();

		$message = (string) \BSF_Admin_Notices::$recorded[0]['message'];

		$this->assertStringContainsString( 'Rate SureCookie', $message );
		$this->assertStringContainsString( 'Maybe later', $message );
		$this->assertStringContainsString( 'I already did', $message );
		$this->assertStringContainsString(
			'wordpress.org/support/plugin/surecookie/reviews/',
			$message
		);
	}

	public function test_rate_button_carries_auto_dismiss_class(): void {
		// Regression guard: clicking the Rate button must trigger the
		// BSF_Admin_Notices `_dismissNoticeNew` handler (which fires the dismiss
		// AJAX + window.open). That handler is bound to `.astra-notice-close`.
		update_option( SURECOOKIE_FIRST_SUCCESSFUL_SCAN_OPTION, 1700000000 );

		$this->notice->display_notice();

		$message = (string) \BSF_Admin_Notices::$recorded[0]['message'];
		$this->assertMatchesRegularExpression(
			'/class="[^"]*button-primary[^"]*astra-notice-close[^"]*"|class="[^"]*astra-notice-close[^"]*button-primary[^"]*"/',
			$message
		);
		$this->assertStringContainsString( 'target="_blank"', $message );
	}

	public function test_maybe_later_carries_the_snooze_interval(): void {
		update_option( SURECOOKIE_FIRST_SUCCESSFUL_SCAN_OPTION, 1700000000 );

		$this->notice->display_notice();

		$message = (string) \BSF_Admin_Notices::$recorded[0]['message'];
		$this->assertStringContainsString(
			'data-repeat-notice-after="' . ( 2 * WEEK_IN_SECONDS ) . '"',
			$message
		);
	}
}

// ---------------------------------------------------------------------------
// Helper functions used by the tests — kept in this file so they load only
// when RatingNoticeTest runs.
// ---------------------------------------------------------------------------

if ( ! function_exists( 'add_filter_stub' ) ) {
	/**
	 * Register a hard-coded filter override for the duration of a test.
	 *
	 * @param string $hook  Filter hook name.
	 * @param mixed  $value Value to always return from apply_filters().
	 */
	function add_filter_stub( string $hook, $value ): void {
		$GLOBALS['__wp_filter_overrides'][ $hook ] = $value;
	}
}

if ( ! function_exists( 'remove_all_filters_stub' ) ) {
	/**
	 * Clear all hard-coded filter overrides between tests.
	 */
	function remove_all_filters_stub(): void {
		$GLOBALS['__wp_filter_overrides'] = [];
	}
}
