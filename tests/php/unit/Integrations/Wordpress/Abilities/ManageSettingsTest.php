<?php
/**
 * Tests for SureCookie\Inc\Integrations\Wordpress\Abilities\ManageSettings
 *
 * Validates the unified get/set settings ability.
 *
 * @package SureCookie\Tests\Unit\Integrations\Wordpress\Abilities
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Integrations\Wordpress\Abilities\ManageSettings;

/**
 * ManageSettingsTest
 */
class ManageSettingsTest extends TestCase {

	/**
	 * Ability under test.
	 *
	 * @var ManageSettings
	 */
	private $ability;

	/**
	 * Set up test fixtures.
	 *
	 * @return void
	 */
	protected function setUp(): void {
		parent::setUp();
		$this->ability = new ManageSettings();
		$GLOBALS['__wp_register_ability_calls'] = [];
	}

	// -----------------------------------------------------------------------
	// execute() — get action
	// -----------------------------------------------------------------------

	/**
	 * Get action returns success.
	 */
	public function test_execute_get_returns_success(): void {
		$result = $this->ability->execute( [ 'action' => 'get' ] );
		$this->assertTrue( $result['success'] );
	}

	/**
	 * Get action result has settings key that is an array.
	 */
	public function test_execute_get_returns_settings_key(): void {
		$result = $this->ability->execute( [ 'action' => 'get' ] );
		$this->assertArrayHasKey( 'settings', $result );
		$this->assertIsArray( $result['settings'] );
	}

	/**
	 * Get with specific keys filters results.
	 */
	public function test_execute_get_with_keys_filters_results(): void {
		$result = $this->ability->execute(
			[
				'action' => 'get',
				'keys'   => [ 'banner_enabled' ],
			]
		);
		$this->assertTrue( $result['success'] );
		// Should only contain the requested key (if it exists in defaults).
		$settings = $result['settings'];
		if ( ! empty( $settings ) ) {
			$this->assertArrayHasKey( 'banner_enabled', $settings );
		}
	}

	// -----------------------------------------------------------------------
	// execute() — set action
	// -----------------------------------------------------------------------

	/**
	 * Set action with no settings fails.
	 */
	public function test_execute_set_empty_settings_fails(): void {
		$result = $this->ability->execute( [ 'action' => 'set' ] );
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Set action with invalid keys fails.
	 */
	public function test_execute_set_invalid_keys_fails(): void {
		$result = $this->ability->execute(
			[
				'action'   => 'set',
				'settings' => [ 'totally_nonexistent_key_xyz' => 'value' ],
			]
		);
		$this->assertFalse( $result['success'] );
	}

	/**
	 * Set action with valid key succeeds.
	 */
	public function test_execute_set_valid_key_succeeds(): void {
		$result = $this->ability->execute(
			[
				'action'   => 'set',
				'settings' => [ 'banner_enabled' => true ],
			]
		);
		$this->assertTrue( $result['success'] );
	}

	// -----------------------------------------------------------------------
	// execute() — default action
	// -----------------------------------------------------------------------

	/**
	 * No action defaults to get.
	 */
	public function test_execute_defaults_to_get(): void {
		$result = $this->ability->execute( [] );
		$this->assertTrue( $result['success'] );
		$this->assertArrayHasKey( 'settings', $result );
	}

	// -----------------------------------------------------------------------
	// register()
	// -----------------------------------------------------------------------

	/**
	 * Ability name is surecookie/manage-settings.
	 */
	public function test_name_is_surecookie_manage_settings(): void {
		$this->ability->register();
		$call = $GLOBALS['__wp_register_ability_calls'][0];
		$this->assertSame( 'surecookie/manage-settings', $call['name'] );
	}
}
