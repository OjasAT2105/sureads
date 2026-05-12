<?php
/**
 * Tests for SureCookie\Inc\Integrations\Wordpress\Abilities\CookieCategories
 *
 * Validates the cookie categories ability delegates to CookieCategoryService.
 *
 * @package SureCookie\Tests\Unit\Integrations\Wordpress\Abilities
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Integrations\Wordpress\Abilities\CookieCategories;

/**
 * CookieCategoriesTest
 */
class CookieCategoriesTest extends TestCase {

	/**
	 * Ability under test.
	 *
	 * @var CookieCategories
	 */
	private $ability;

	/**
	 * Set up test fixtures.
	 *
	 * @return void
	 */
	protected function setUp(): void {
		parent::setUp();
		$this->ability = new CookieCategories();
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
	// execute() — list
	// -----------------------------------------------------------------------

	/**
	 * List action returns success.
	 */
	public function test_execute_list_returns_success(): void {
		$result = $this->ability->execute( [ 'action' => 'list' ] );
		$this->assertTrue( $result['success'] );
	}

	/**
	 * List action returns categories and count.
	 */
	public function test_execute_list_returns_categories_key(): void {
		$result = $this->ability->execute( [ 'action' => 'list' ] );
		$this->assertArrayHasKey( 'categories', $result );
		$this->assertArrayHasKey( 'count', $result );
	}

	// -----------------------------------------------------------------------
	// execute() — validation
	// -----------------------------------------------------------------------

	/**
	 * Create without name fails.
	 */
	public function test_execute_create_empty_name_fails(): void {
		$result = $this->ability->execute(
			[
				'action' => 'create',
				'name'   => '',
			]
		);
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Update without category_id fails.
	 */
	public function test_execute_update_empty_id_fails(): void {
		$result = $this->ability->execute(
			[
				'action' => 'update',
				'name'   => 'Updated',
			]
		);
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Delete without category_id fails.
	 */
	public function test_execute_delete_empty_id_fails(): void {
		$result = $this->ability->execute( [ 'action' => 'delete' ] );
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
