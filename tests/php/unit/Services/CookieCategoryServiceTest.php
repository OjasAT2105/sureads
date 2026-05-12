<?php
/**
 * Tests for SureCookie\Inc\Services\CookieCategoryService
 *
 * Validates cookie category CRUD operations.
 *
 * @package SureCookie\Tests\Unit\Services
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Services\CookieCategoryService;

/**
 * CookieCategoryServiceTest
 */
class CookieCategoryServiceTest extends TestCase {

	/**
	 * Service under test.
	 *
	 * @var CookieCategoryService
	 */
	private $service;

	/**
	 * Set up test fixtures.
	 *
	 * @return void
	 */
	protected function setUp(): void {
		parent::setUp();
		// Reset in-memory option store so tests are isolated.
		$GLOBALS['__wp_options_store'] = [];
		$this->service = new CookieCategoryService();
	}

	// -----------------------------------------------------------------------
	// get_categories()
	// -----------------------------------------------------------------------

	/**
	 * Get categories returns success.
	 */
	public function test_get_categories_returns_success(): void {
		$result = $this->service->get_categories();
		$this->assertTrue( $result['success'] );
	}

	/**
	 * Get categories result has the expected keys.
	 */
	public function test_get_categories_has_required_keys(): void {
		$result = $this->service->get_categories();
		$this->assertArrayHasKey( 'success', $result );
		$this->assertArrayHasKey( 'message', $result );
		$this->assertArrayHasKey( 'categories', $result );
		$this->assertArrayHasKey( 'count', $result );
	}

	/**
	 * Get categories count is an integer.
	 */
	public function test_get_categories_count_is_int(): void {
		$result = $this->service->get_categories();
		$this->assertIsInt( $result['count'] );
	}

	// -----------------------------------------------------------------------
	// create_category()
	// -----------------------------------------------------------------------

	/**
	 * Creating a category without name fails.
	 */
	public function test_create_category_empty_name_fails(): void {
		$result = $this->service->create_category( [ 'name' => '' ] );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Creating a category with valid data succeeds.
	 */
	public function test_create_category_success_returns_category(): void {
		$result = $this->service->create_category(
			[
				'name'        => 'Test Category',
				'description' => 'A test category.',
			]
		);
		$this->assertTrue( $result['success'] );
		$this->assertArrayHasKey( 'category', $result );
	}

	/**
	 * Created category has all expected fields.
	 */
	public function test_create_category_has_expected_fields(): void {
		$result   = $this->service->create_category( [ 'name' => 'Field Check' ] );
		$category = $result['category'];
		$this->assertArrayHasKey( 'id', $category );
		$this->assertArrayHasKey( 'name', $category );
		$this->assertArrayHasKey( 'description', $category );
		$this->assertArrayHasKey( 'required', $category );
	}

	/**
	 * Created category 'required' defaults to false.
	 */
	public function test_create_category_required_defaults_to_false(): void {
		$result = $this->service->create_category( [ 'name' => 'Default Required' ] );
		$this->assertFalse( $result['category']['required'] );
	}

	// -----------------------------------------------------------------------
	// update_category()
	// -----------------------------------------------------------------------

	/**
	 * Updating with empty ID fails.
	 */
	public function test_update_category_empty_id_fails(): void {
		$result = $this->service->update_category( '', [ 'name' => 'Updated' ] );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Updating a non-existent category fails.
	 */
	public function test_update_category_not_found_fails(): void {
		$result = $this->service->update_category( 'nonexistent_cat', [ 'name' => 'Updated' ] );
		$this->assertFalse( $result['success'] );
	}

	// -----------------------------------------------------------------------
	// delete_category()
	// -----------------------------------------------------------------------

	/**
	 * Deleting with empty ID fails.
	 */
	public function test_delete_category_empty_id_fails(): void {
		$result = $this->service->delete_category( '', false );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Deleting a non-existent category fails.
	 */
	public function test_delete_category_not_found_fails(): void {
		$result = $this->service->delete_category( 'nonexistent_cat', false );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Default categories cannot be deleted.
	 */
	public function test_delete_default_category_fails(): void {
		$result = $this->service->delete_category( 'uncategorized', false );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Delete result contains cookie count keys on success.
	 *
	 * Creates a custom category first, then deletes it to verify
	 * the response structure includes cookies_moved and cookies_deleted.
	 */
	public function test_delete_category_returns_structure(): void {
		// Create a custom (non-default) category first.
		$create_result = $this->service->create_category( [ 'name' => 'Deletable Category' ] );
		$this->assertTrue( $create_result['success'] );
		$category_id = $create_result['category']['id'];

		$result = $this->service->delete_category( $category_id, false );
		$this->assertTrue( $result['success'] );
		$this->assertArrayHasKey( 'cookies_moved', $result );
		$this->assertArrayHasKey( 'cookies_deleted', $result );
	}
}
