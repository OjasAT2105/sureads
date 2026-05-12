<?php
/**
 * Tests for SureCookie\Inc\Integrations\Wordpress\Abilities\SiteScanner
 *
 * Validates the site scanner ability for status, start, logs, and cancel actions.
 *
 * @package SureCookie\Tests\Unit\Integrations\Wordpress\Abilities
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Integrations\Wordpress\Abilities\SiteScanner;

/**
 * SiteScannerTest
 */
class SiteScannerTest extends TestCase {

	/**
	 * Ability under test.
	 *
	 * @var SiteScanner
	 */
	private $ability;

	/**
	 * Set up test fixtures.
	 *
	 * @return void
	 */
	protected function setUp(): void {
		parent::setUp();
		$this->ability = new SiteScanner();
	}

	// -----------------------------------------------------------------------
	// execute() — status action
	// -----------------------------------------------------------------------

	/**
	 * Status action returns success.
	 */
	public function test_execute_status_returns_success(): void {
		$result = $this->ability->execute( [ 'action' => 'status' ] );
		$this->assertTrue( $result['success'] );
	}

	/**
	 * Status result has data key.
	 */
	public function test_execute_status_has_data_key(): void {
		$result = $this->ability->execute( [ 'action' => 'status' ] );
		$this->assertArrayHasKey( 'data', $result );
	}

	/**
	 * Status data contains in_progress flag.
	 */
	public function test_execute_status_data_has_in_progress(): void {
		$result = $this->ability->execute( [ 'action' => 'status' ] );
		$this->assertArrayHasKey( 'in_progress', $result['data'] );
		$this->assertIsBool( $result['data']['in_progress'] );
	}

	// -----------------------------------------------------------------------
	// execute() — logs action
	// -----------------------------------------------------------------------

	/**
	 * Logs action returns success.
	 */
	public function test_execute_logs_returns_success(): void {
		$result = $this->ability->execute( [ 'action' => 'logs' ] );
		$this->assertTrue( $result['success'] );
	}

	/**
	 * Logs result has data key.
	 */
	public function test_execute_logs_has_data_key(): void {
		$result = $this->ability->execute( [ 'action' => 'logs' ] );
		$this->assertArrayHasKey( 'data', $result );
	}

	// -----------------------------------------------------------------------
	// execute() — invalid action
	// -----------------------------------------------------------------------

	/**
	 * Invalid action returns error.
	 */
	public function test_execute_invalid_action_returns_error(): void {
		$result = $this->ability->execute( [ 'action' => 'unknown' ] );
		$this->assertFalse( $result['success'] );
	}

	// -----------------------------------------------------------------------
	// execute() — default action
	// -----------------------------------------------------------------------

	/**
	 * No action defaults to status.
	 */
	public function test_execute_defaults_to_status(): void {
		$result = $this->ability->execute( [] );
		$this->assertTrue( $result['success'] );
		$this->assertArrayHasKey( 'data', $result );
	}

	// -----------------------------------------------------------------------
	// execute() — null input
	// -----------------------------------------------------------------------

	/**
	 * Null input is handled without crash.
	 */
	public function test_execute_null_input_handled(): void {
		$result = $this->ability->execute( null );
		$this->assertTrue( $result['success'] );
	}
}
