<?php
/**
 * Tests for SureCookie\Inc\Utils\Options
 *
 * Verifies that the plugin's settings registry returns the correct structure,
 * types, defaults, and filtered option lists.
 *
 * @package SureCookie\Tests\Unit\Utils
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Utils\Options;

/**
 * OptionsTest
 */
class OptionsTest extends TestCase {

	// -----------------------------------------------------------------------
	// Options::get_all_configurations()
	// -----------------------------------------------------------------------

	/**
	 * Returns a non-empty associative array.
	 */
	public function test_get_all_configurations_returns_non_empty_array(): void {
		$config = Options::get_all_configurations();
		$this->assertIsArray( $config );
		$this->assertNotEmpty( $config );
	}

	/**
	 * Every configuration entry has a 'type' and a 'default' key.
	 */
	public function test_get_all_configurations_entries_have_type_and_default(): void {
		$config = Options::get_all_configurations();
		foreach ( $config as $key => $entry ) {
			$this->assertArrayHasKey( 'type', $entry, "Option '{$key}' is missing the 'type' key." );
			$this->assertArrayHasKey( 'default', $entry, "Option '{$key}' is missing the 'default' key." );
		}
	}

	/**
	 * All declared types are one of the supported values.
	 */
	public function test_get_all_configurations_types_are_valid(): void {
		$valid_types = [ 'bool', 'int', 'string', 'array', 'stylesheet' ];
		$config      = Options::get_all_configurations();
		foreach ( $config as $key => $entry ) {
			$this->assertContains(
				$entry['type'],
				$valid_types,
				"Option '{$key}' has an invalid type '{$entry['type']}'."
			);
		}
	}

	/**
	 * Core settings are present with expected types.
	 */
	public function test_get_all_configurations_has_core_settings(): void {
		$config = Options::get_all_configurations();

		$expected = [
			'banner_enabled'          => 'bool',
			'consent_logging_enabled' => 'bool',
			'banner_position'         => 'string',
			'banner_animation'        => 'string',
			'cookie_categories'       => 'array',
			'consent_duration_days'   => 'int',
			'banner_width'            => 'int',
			'color_palette'           => 'string',
		];

		foreach ( $expected as $key => $type ) {
			$this->assertArrayHasKey( $key, $config, "Option '{$key}' is missing from configurations." );
			$this->assertSame( $type, $config[ $key ]['type'], "Option '{$key}' has wrong type." );
		}
	}

	/**
	 * 'banner_enabled' defaults to true.
	 */
	public function test_get_all_configurations_banner_enabled_defaults_to_true(): void {
		$config = Options::get_all_configurations();
		$this->assertTrue( $config['banner_enabled']['default'] );
	}

	/**
	 * 'consent_logging_enabled' defaults to true.
	 */
	public function test_get_all_configurations_consent_logging_enabled_defaults_to_true(): void {
		$config = Options::get_all_configurations();
		$this->assertTrue( $config['consent_logging_enabled']['default'] );
	}

	/**
	 * 'consent_duration_days' defaults to a positive integer.
	 */
	public function test_get_all_configurations_consent_duration_days_default_is_positive_int(): void {
		$config  = Options::get_all_configurations();
		$default = $config['consent_duration_days']['default'];
		$this->assertIsInt( $default );
		$this->assertGreaterThan( 0, $default );
	}

	/**
	 * 'cookie_categories' default is a non-empty array.
	 */
	public function test_get_all_configurations_cookie_categories_default_is_non_empty_array(): void {
		$config  = Options::get_all_configurations();
		$default = $config['cookie_categories']['default'];
		$this->assertIsArray( $default );
		$this->assertNotEmpty( $default );
	}

	/**
	 * 'color_palette' default is a non-empty string.
	 */
	public function test_get_all_configurations_color_palette_default_is_non_empty_string(): void {
		$config  = Options::get_all_configurations();
		$default = $config['color_palette']['default'];
		$this->assertIsString( $default );
		$this->assertNotEmpty( $default );
	}

	// -----------------------------------------------------------------------
	// Options::get_frontend_options()
	// -----------------------------------------------------------------------

	/**
	 * Returns a non-empty array of strings.
	 */
	public function test_get_frontend_options_returns_non_empty_array(): void {
		$options = Options::get_frontend_options();
		$this->assertIsArray( $options );
		$this->assertNotEmpty( $options );
	}

	/**
	 * All entries are strings.
	 */
	public function test_get_frontend_options_entries_are_strings(): void {
		$options = Options::get_frontend_options();
		foreach ( $options as $option ) {
			$this->assertIsString( $option );
		}
	}

	/**
	 * Critical frontend keys are included.
	 */
	public function test_get_frontend_options_includes_critical_keys(): void {
		$options = Options::get_frontend_options();

		$critical = [
			'banner_enabled',
			'cookie_categories',
			'consent_logging_enabled',
			'consent_duration_days',
			'banner_animation',
		];

		foreach ( $critical as $key ) {
			$this->assertContains( $key, $options, "Key '{$key}' is missing from frontend options." );
		}
	}

	/**
	 * All frontend option keys exist in get_all_configurations().
	 */
	public function test_get_frontend_options_keys_exist_in_all_configurations(): void {
		$frontend_keys = Options::get_frontend_options();
		$all_config    = Options::get_all_configurations();

		foreach ( $frontend_keys as $key ) {
			$this->assertArrayHasKey(
				$key,
				$all_config,
				"Frontend option '{$key}' does not exist in get_all_configurations()."
			);
		}
	}

	// -----------------------------------------------------------------------
	// Options::get_option_type()
	// -----------------------------------------------------------------------

	/**
	 * Returns 'bool' for boolean-typed options.
	 */
	public function test_get_option_type_returns_bool_for_banner_enabled(): void {
		$this->assertSame( 'bool', Options::get_option_type( 'banner_enabled' ) );
	}

	/**
	 * Returns 'string' for string-typed options.
	 */
	public function test_get_option_type_returns_string_for_color_palette(): void {
		$this->assertSame( 'string', Options::get_option_type( 'color_palette' ) );
	}

	/**
	 * Returns 'int' for integer-typed options.
	 */
	public function test_get_option_type_returns_int_for_consent_duration_days(): void {
		$this->assertSame( 'int', Options::get_option_type( 'consent_duration_days' ) );
	}

	/**
	 * Returns 'array' for array-typed options.
	 */
	public function test_get_option_type_returns_array_for_cookie_categories(): void {
		$this->assertSame( 'array', Options::get_option_type( 'cookie_categories' ) );
	}

	/**
	 * Returns 'string' as the fallback for unknown options.
	 */
	public function test_get_option_type_returns_string_for_unknown_option(): void {
		$this->assertSame( 'string', Options::get_option_type( 'nonexistent_option' ) );
	}
}
