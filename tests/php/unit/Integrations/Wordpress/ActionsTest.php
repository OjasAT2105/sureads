<?php
/**
 * Tests for SureCookie\Inc\Integrations\Wordpress\Actions
 *
 * Validates the ability class registry.
 *
 * @package SureCookie\Tests\Unit\Integrations\Wordpress
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Integrations\Wordpress\Actions;
use SureCookie\Inc\Integrations\Wordpress\Base;

/**
 * ActionsTest
 */
class ActionsTest extends TestCase {

	// -----------------------------------------------------------------------
	// get_abilities()
	// -----------------------------------------------------------------------

	/**
	 * Returns an array.
	 */
	public function test_get_abilities_returns_array(): void {
		$this->assertIsArray( Actions::get_abilities() );
	}

	/**
	 * Registry contains exactly five ability classes.
	 */
	public function test_get_abilities_contains_five_classes(): void {
		$this->assertCount( 5, Actions::get_abilities() );
	}

	/**
	 * Every registered class exists.
	 */
	public function test_get_abilities_all_classes_exist(): void {
		foreach ( Actions::get_abilities() as $class ) {
			$this->assertTrue( class_exists( $class ), "Class {$class} does not exist." );
		}
	}

	/**
	 * Every registered class extends the Base ability class.
	 */
	public function test_get_abilities_all_extend_base(): void {
		foreach ( Actions::get_abilities() as $class ) {
			$this->assertTrue(
				is_subclass_of( $class, Base::class ),
				"{$class} does not extend Base."
			);
		}
	}
}
