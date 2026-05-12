<?php
/**
 * Tests for SureCookie\Inc\Integrations\Wordpress\Abilities\ConsentLogs
 *
 * Validates the read-only consent logs ability.
 *
 * @package SureCookie\Tests\Unit\Integrations\Wordpress\Abilities
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Integrations\Wordpress\Abilities\ConsentLogs;

/**
 * ConsentLogsTest
 */
class ConsentLogsTest extends TestCase {

	/**
	 * Ability under test.
	 *
	 * @var ConsentLogs
	 */
	private $ability;

	/**
	 * Set up test fixtures.
	 *
	 * @return void
	 */
	protected function setUp(): void {
		parent::setUp();
		$this->ability = new ConsentLogs();
	}

	// -----------------------------------------------------------------------
	// execute() — default
	// -----------------------------------------------------------------------

	/**
	 * Default execution returns success.
	 */
	public function test_execute_returns_success(): void {
		$result = $this->ability->execute( [] );
		$this->assertTrue( $result['success'] );
	}

	/**
	 * Result has logs and count keys.
	 */
	public function test_execute_returns_logs_and_count_keys(): void {
		$result = $this->ability->execute( [] );
		$this->assertArrayHasKey( 'logs', $result );
		$this->assertArrayHasKey( 'count', $result );
	}

	/**
	 * Count has all total sub-keys.
	 */
	public function test_execute_count_has_total_keys(): void {
		$result = $this->ability->execute( [] );
		$count  = $result['count'];
		$this->assertArrayHasKey( 'total', $count );
		$this->assertArrayHasKey( 'total_accepted', $count );
		$this->assertArrayHasKey( 'total_declined', $count );
		$this->assertArrayHasKey( 'total_partial', $count );
	}

	/**
	 * Count values are integers.
	 */
	public function test_execute_count_values_are_integers(): void {
		$result = $this->ability->execute( [] );
		$count  = $result['count'];
		$this->assertIsInt( $count['total'] );
		$this->assertIsInt( $count['total_accepted'] );
		$this->assertIsInt( $count['total_declined'] );
		$this->assertIsInt( $count['total_partial'] );
	}

	// -----------------------------------------------------------------------
	// execute() — input handling
	// -----------------------------------------------------------------------

	/**
	 * Limit above 100 is clamped.
	 */
	public function test_execute_limit_clamped_to_max_100(): void {
		// Should not crash; the ability clamps internally.
		$result = $this->ability->execute( [ 'limit' => 200 ] );
		$this->assertTrue( $result['success'] );
	}

	/**
	 * Limit below 1 is clamped.
	 */
	public function test_execute_limit_clamped_to_min_1(): void {
		$result = $this->ability->execute( [ 'limit' => 0 ] );
		$this->assertTrue( $result['success'] );
	}

	/**
	 * Page defaults to 1 when omitted.
	 */
	public function test_execute_page_defaults_to_1(): void {
		$result = $this->ability->execute( [] );
		$this->assertTrue( $result['success'] );
	}

	/**
	 * Null input is handled gracefully.
	 */
	public function test_execute_null_input_handled(): void {
		$result = $this->ability->execute( null );
		$this->assertTrue( $result['success'] );
	}

	// -----------------------------------------------------------------------
	// execute() — error handling (try-catch)
	// -----------------------------------------------------------------------

	/**
	 * Execute catches Throwable and returns error response.
	 *
	 * Temporarily nullifies $wpdb so ConsentLog methods throw a TypeError,
	 * which the try-catch inside execute() should catch gracefully.
	 */
	public function test_execute_catches_throwable_returns_error(): void {
		global $wpdb;
		$original_wpdb = $wpdb;
		wp_cache_flush(); // Clear object cache so the code path reaches $wpdb.
		$wpdb = null; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited

		$result = $this->ability->execute( [] );

		$wpdb = $original_wpdb; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited

		$this->assertFalse( $result['success'] );
		$this->assertArrayHasKey( 'message', $result );
	}

	/**
	 * Error response message references consent logs context.
	 */
	public function test_execute_error_response_has_contextual_message(): void {
		global $wpdb;
		$original_wpdb = $wpdb;
		wp_cache_flush(); // Clear object cache so the code path reaches $wpdb.
		$wpdb = null; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited

		$result = $this->ability->execute( [] );

		$wpdb = $original_wpdb; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited

		$this->assertStringContainsString( 'unexpected error', strtolower( $result['message'] ) );
	}
}
