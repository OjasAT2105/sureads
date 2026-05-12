<?php
/**
 * Tests for SureCookie\Inc\Integrations\Wordpress\Init
 *
 * Validates the WordPress Abilities API bootstrap class.
 *
 * @package SureCookie\Tests\Unit\Integrations\Wordpress
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Integrations\Wordpress\Init;

/**
 * InitTest
 */
class InitTest extends TestCase {

	/**
	 * Set up test fixtures.
	 *
	 * @return void
	 */
	protected function setUp(): void {
		parent::setUp();
		$GLOBALS['__wp_register_ability_calls']          = [];
		$GLOBALS['__wp_register_ability_category_calls'] = [];
	}

	// -----------------------------------------------------------------------
	// CATEGORY_SLUG constant
	// -----------------------------------------------------------------------

	/**
	 * Category slug constant is 'surecookie'.
	 */
	public function test_category_slug_constant_is_surecookie(): void {
		$this->assertSame( 'surecookie', Init::CATEGORY_SLUG );
	}

	// -----------------------------------------------------------------------
	// register_category()
	// -----------------------------------------------------------------------

	/**
	 * Register category calls wp_register_ability_category.
	 */
	public function test_register_category_calls_wp_function(): void {
		$init = new Init();
		$init->register_category();
		$this->assertNotEmpty( $GLOBALS['__wp_register_ability_category_calls'] );
		$this->assertSame( 'surecookie', $GLOBALS['__wp_register_ability_category_calls'][0]['slug'] );
	}

	/**
	 * Register category passes label and description.
	 */
	public function test_register_category_passes_label_and_description(): void {
		$init = new Init();
		$init->register_category();
		$args = $GLOBALS['__wp_register_ability_category_calls'][0]['args'];
		$this->assertArrayHasKey( 'label', $args );
		$this->assertArrayHasKey( 'description', $args );
		$this->assertIsString( $args['label'] );
		$this->assertIsString( $args['description'] );
	}

	// -----------------------------------------------------------------------
	// register_abilities()
	// -----------------------------------------------------------------------

	/**
	 * Register abilities registers all five abilities.
	 */
	public function test_register_abilities_registers_all_five(): void {
		$init = new Init();
		$init->register_abilities();
		$this->assertCount( 5, $GLOBALS['__wp_register_ability_calls'] );
	}

	/**
	 * All registered abilities belong to the surecookie category.
	 */
	public function test_register_abilities_all_in_surecookie_category(): void {
		$init = new Init();
		$init->register_abilities();
		foreach ( $GLOBALS['__wp_register_ability_calls'] as $call ) {
			$this->assertSame( 'surecookie', $call['args']['category'] );
		}
	}
}
