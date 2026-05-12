<?php
/**
 * Tests for SureCookie\Inc\Functions\Settings
 *
 * Validates that Settings::get_cleaned_value() dispatches correctly to
 * the Sanitize helpers based on the type registered in Options.
 *
 * @package SureCookie\Tests\Unit\Functions
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Functions\Settings;

/**
 * SettingsTest
 */
class SettingsTest extends TestCase {

	// -----------------------------------------------------------------------
	// Settings::get_cleaned_value() — bool options
	// -----------------------------------------------------------------------

	/**
	 * Bool option: truthy string '1' → true.
	 */
	public function test_get_cleaned_value_bool_truthy_string(): void {
		$result = Settings::get_cleaned_value( 'banner_enabled', '1' );
		$this->assertTrue( $result );
	}

	/**
	 * Bool option: false → false.
	 */
	public function test_get_cleaned_value_bool_false(): void {
		$result = Settings::get_cleaned_value( 'banner_enabled', false );
		$this->assertFalse( $result );
	}

	/**
	 * Bool option: integer 1 → true.
	 */
	public function test_get_cleaned_value_bool_integer_one(): void {
		$result = Settings::get_cleaned_value( 'accept_all_enabled', 1 );
		$this->assertTrue( $result );
	}

	/**
	 * Bool option: 0 → false.
	 */
	public function test_get_cleaned_value_bool_zero(): void {
		$result = Settings::get_cleaned_value( 'preview_enabled', 0 );
		$this->assertFalse( $result );
	}

	/**
	 * Bool option: return value is always a PHP bool.
	 */
	public function test_get_cleaned_value_bool_returns_bool_type(): void {
		$this->assertIsBool( Settings::get_cleaned_value( 'banner_enabled', 'yes' ) );
		$this->assertIsBool( Settings::get_cleaned_value( 'banner_enabled', '' ) );
	}

	// -----------------------------------------------------------------------
	// Settings::get_cleaned_value() — int options
	// -----------------------------------------------------------------------

	/**
	 * Int option: numeric string → int.
	 */
	public function test_get_cleaned_value_int_numeric_string(): void {
		$result = Settings::get_cleaned_value( 'consent_duration_days', '42' );
		$this->assertSame( 42, $result );
	}

	/**
	 * Int option: positive integer passthrough.
	 */
	public function test_get_cleaned_value_int_positive_integer(): void {
		$result = Settings::get_cleaned_value( 'banner_width', 650 );
		$this->assertSame( 650, $result );
	}

	/**
	 * Int option: negative value → 0 (absint behaviour).
	 */
	public function test_get_cleaned_value_int_negative_becomes_zero(): void {
		$result = Settings::get_cleaned_value( 'consent_duration_days', -10 );
		$this->assertSame( 10, $result );
	}

	/**
	 * Int option: return value is always an integer.
	 */
	public function test_get_cleaned_value_int_returns_int_type(): void {
		$this->assertIsInt( Settings::get_cleaned_value( 'banner_width', '999' ) );
	}

	// -----------------------------------------------------------------------
	// Settings::get_cleaned_value() — string options
	// -----------------------------------------------------------------------

	/**
	 * String option: plain text passes through.
	 */
	public function test_get_cleaned_value_string_plain_text(): void {
		$result = Settings::get_cleaned_value( 'banner_position', 'bottom' );
		$this->assertSame( 'bottom', $result );
	}

	/**
	 * String option: empty string returns empty string.
	 */
	public function test_get_cleaned_value_string_empty(): void {
		$result = Settings::get_cleaned_value( 'message_heading', '' );
		$this->assertSame( '', $result );
	}

	/**
	 * String option: return value is always a string.
	 */
	public function test_get_cleaned_value_string_returns_string_type(): void {
		$this->assertIsString( Settings::get_cleaned_value( 'banner_position', 'top' ) );
	}

	// -----------------------------------------------------------------------
	// Settings::get_cleaned_value() — array options
	// -----------------------------------------------------------------------

	/**
	 * Array option: associative array sanitised per element.
	 */
	public function test_get_cleaned_value_array_associative(): void {
		$input  = [ 'id' => '1', 'name' => 'GDPR' ];
		$result = Settings::get_cleaned_value( 'compliance_law', $input );
		$this->assertIsArray( $result );
		$this->assertSame( '1', $result['id'] );
		$this->assertSame( 'GDPR', $result['name'] );
	}

	/**
	 * Array option: empty array returns empty array.
	 */
	public function test_get_cleaned_value_array_empty(): void {
		$result = Settings::get_cleaned_value( 'scan_pages', [] );
		$this->assertIsArray( $result );
		$this->assertEmpty( $result );
	}

	/**
	 * Array option: return value is always an array.
	 */
	public function test_get_cleaned_value_array_returns_array_type(): void {
		$this->assertIsArray( Settings::get_cleaned_value( 'compliance_law', [ 'id' => '2' ] ) );
	}

	// -----------------------------------------------------------------------
	// Settings::get_cleaned_value() — unknown key defaults to string
	// -----------------------------------------------------------------------

	/**
	 * Unknown option key: falls through to string sanitisation.
	 */
	public function test_get_cleaned_value_unknown_key_defaults_to_string(): void {
		$result = Settings::get_cleaned_value( 'non_existent_option', 'test_value' );
		$this->assertIsString( $result );
		$this->assertSame( 'test_value', $result );
	}
}
