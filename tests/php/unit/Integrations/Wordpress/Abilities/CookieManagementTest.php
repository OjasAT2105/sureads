<?php
/**
 * Tests for SureCookie\Inc\Integrations\Wordpress\Abilities\CookieManagement
 *
 * Validates the cookie management ability delegates to CookieService.
 *
 * @package SureCookie\Tests\Unit\Integrations\Wordpress\Abilities
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Integrations\Wordpress\Abilities\CookieManagement;

/**
 * CookieManagementTest
 */
class CookieManagementTest extends TestCase {

	/**
	 * Ability under test.
	 *
	 * @var CookieManagement
	 */
	private $ability;

	/**
	 * Set up test fixtures.
	 *
	 * @return void
	 */
	protected function setUp(): void {
		parent::setUp();
		$this->ability = new CookieManagement();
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
	// execute() — list actions
	// -----------------------------------------------------------------------

	/**
	 * list_scanned action delegates to service and returns result.
	 */
	public function test_execute_list_scanned_delegates_to_service(): void {
		$result = $this->ability->execute( [ 'action' => 'list_scanned' ] );
		// With empty scanned cookies, service returns failure.
		$this->assertArrayHasKey( 'success', $result );
	}

	/**
	 * list_custom action delegates to service and returns success.
	 */
	public function test_execute_list_custom_delegates_to_service(): void {
		$result = $this->ability->execute( [ 'action' => 'list_custom' ] );
		$this->assertTrue( $result['success'] );
	}

	// -----------------------------------------------------------------------
	// execute() — create / delete / recategorize validation
	// -----------------------------------------------------------------------

	/**
	 * create_custom without name fails.
	 */
	public function test_execute_create_custom_missing_name_fails(): void {
		$result = $this->ability->execute(
			[
				'action'   => 'create_custom',
				'category' => 'analytics',
			]
		);
		$this->assertFalse( $result['success'] );
	}

	/**
	 * delete_custom without cookie_id fails.
	 */
	public function test_execute_delete_custom_empty_id_fails(): void {
		$result = $this->ability->execute( [ 'action' => 'delete_custom' ] );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * recategorize_scanned without cookie_name fails.
	 */
	public function test_execute_recategorize_empty_name_fails(): void {
		$result = $this->ability->execute(
			[
				'action'           => 'recategorize_scanned',
				'current_category' => 'analytics',
				'new_category'     => 'marketing',
			]
		);
		$this->assertFalse( $result['success'] );
	}

	// -----------------------------------------------------------------------
	// execute() — null input
	// -----------------------------------------------------------------------

	/**
	 * Null input defaults gracefully.
	 */
	public function test_execute_null_input_defaults_gracefully(): void {
		$result = $this->ability->execute( null );
		$this->assertFalse( $result['success'] );
	}
}
