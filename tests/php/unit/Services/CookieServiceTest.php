<?php
/**
 * Tests for SureCookie\Inc\Services\CookieService
 *
 * Validates custom cookie CRUD operations and scanned cookie management.
 *
 * @package SureCookie\Tests\Unit\Services
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Services\CookieService;

/**
 * CookieServiceTest
 */
class CookieServiceTest extends TestCase {

	/**
	 * Service under test.
	 *
	 * @var CookieService
	 */
	private $service;

	/**
	 * Set up test fixtures.
	 *
	 * @return void
	 */
	protected function setUp(): void {
		parent::setUp();
		$this->service = new CookieService();
	}

	// -----------------------------------------------------------------------
	// get_scanned_cookies()
	// -----------------------------------------------------------------------

	/**
	 * Scanned cookies returns failure when option is empty.
	 */
	public function test_get_scanned_cookies_empty_returns_failure(): void {
		$result = $this->service->get_scanned_cookies();
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Scanned cookies failure result has the expected keys.
	 */
	public function test_get_scanned_cookies_empty_has_message(): void {
		$result = $this->service->get_scanned_cookies();
		$this->assertArrayHasKey( 'message', $result );
		$this->assertIsString( $result['message'] );
	}

	// -----------------------------------------------------------------------
	// get_custom_cookies()
	// -----------------------------------------------------------------------

	/**
	 * Custom cookies returns success.
	 */
	public function test_get_custom_cookies_returns_success(): void {
		$result = $this->service->get_custom_cookies();
		$this->assertTrue( $result['success'] );
	}

	/**
	 * Custom cookies result has the expected structure.
	 */
	public function test_get_custom_cookies_returns_array_type(): void {
		$result = $this->service->get_custom_cookies();
		$this->assertArrayHasKey( 'success', $result );
		$this->assertArrayHasKey( 'message', $result );
		$this->assertArrayHasKey( 'cookies', $result );
		$this->assertArrayHasKey( 'count', $result );
	}

	/**
	 * Custom cookies count is an integer.
	 */
	public function test_get_custom_cookies_count_is_int(): void {
		$result = $this->service->get_custom_cookies();
		$this->assertIsInt( $result['count'] );
	}

	// -----------------------------------------------------------------------
	// create_custom_cookie()
	// -----------------------------------------------------------------------

	/**
	 * Creating a cookie without name fails.
	 */
	public function test_create_custom_cookie_missing_name_fails(): void {
		$result = $this->service->create_custom_cookie( [ 'category' => 'analytics' ] );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Creating a cookie without category fails.
	 */
	public function test_create_custom_cookie_missing_category_fails(): void {
		$result = $this->service->create_custom_cookie( [ 'name' => 'test_cookie' ] );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Creating a cookie with valid data succeeds.
	 */
	public function test_create_custom_cookie_success_returns_cookie(): void {
		$result = $this->service->create_custom_cookie(
			[
				'name'        => 'my_cookie_' . time(),
				'category'    => 'analytics',
				'description' => 'Test cookie',
				'duration'    => '30',
			]
		);
		$this->assertTrue( $result['success'] );
		$this->assertArrayHasKey( 'cookie', $result );
	}

	/**
	 * Created cookie has all required fields.
	 */
	public function test_create_custom_cookie_has_required_fields(): void {
		$result = $this->service->create_custom_cookie(
			[
				'name'        => 'my_fields_cookie_' . time(),
				'category'    => 'marketing',
				'description' => 'Fields test',
				'duration'    => '7',
			]
		);
		$cookie = $result['cookie'];
		$this->assertArrayHasKey( 'id', $cookie );
		$this->assertArrayHasKey( 'name', $cookie );
		$this->assertArrayHasKey( 'category', $cookie );
		$this->assertArrayHasKey( 'description', $cookie );
		$this->assertArrayHasKey( 'expires', $cookie );
	}

	/**
	 * Created cookie type defaults to 'custom'.
	 */
	public function test_create_custom_cookie_type_defaults_to_custom(): void {
		$result = $this->service->create_custom_cookie(
			[
				'name'        => 'my_type_cookie_' . time(),
				'category'    => 'essential',
				'description' => 'Type test',
				'duration'    => '1',
			]
		);
		$this->assertSame( 'custom', $result['cookie']['type'] );
	}

	// -----------------------------------------------------------------------
	// update_custom_cookie()
	// -----------------------------------------------------------------------

	/**
	 * Updating with empty ID fails.
	 */
	public function test_update_custom_cookie_empty_id_fails(): void {
		$result = $this->service->update_custom_cookie( '', [ 'name' => 'new_name' ] );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Updating a non-existent cookie fails.
	 */
	public function test_update_custom_cookie_not_found_fails(): void {
		$result = $this->service->update_custom_cookie( 'nonexistent_123', [ 'name' => 'new_name' ] );
		$this->assertFalse( $result['success'] );
	}

	// -----------------------------------------------------------------------
	// delete_custom_cookie()
	// -----------------------------------------------------------------------

	/**
	 * Deleting with empty ID fails.
	 */
	public function test_delete_custom_cookie_empty_id_fails(): void {
		$result = $this->service->delete_custom_cookie( '' );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Deleting a non-existent cookie fails.
	 */
	public function test_delete_custom_cookie_not_found_fails(): void {
		$result = $this->service->delete_custom_cookie( 'nonexistent_123' );
		$this->assertFalse( $result['success'] );
	}

	// -----------------------------------------------------------------------
	// update_scanned_cookie_category()
	// -----------------------------------------------------------------------

	/**
	 * Recategorize fails with empty cookie name.
	 */
	public function test_update_scanned_category_empty_name_fails(): void {
		$result = $this->service->update_scanned_cookie_category( '', 'analytics', 'marketing' );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Recategorize fails with empty current category.
	 */
	public function test_update_scanned_category_empty_current_fails(): void {
		$result = $this->service->update_scanned_cookie_category( 'test_cookie', '', 'marketing' );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Recategorize fails with empty new category.
	 */
	public function test_update_scanned_category_empty_new_fails(): void {
		$result = $this->service->update_scanned_cookie_category( 'test_cookie', 'analytics', '' );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Recategorize with same category returns success noop.
	 */
	public function test_update_scanned_category_same_noop(): void {
		$result = $this->service->update_scanned_cookie_category( 'test_cookie', 'analytics', 'analytics' );
		$this->assertTrue( $result['success'] );
		$this->assertStringContainsString( 'already', $result['message'] );
	}
}
