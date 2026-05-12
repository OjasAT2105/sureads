<?php
/**
 * Tests for SureCookie\Inc\Functions\Sanitize
 *
 * Verifies that all sanitization helpers in the Sanitize class return the
 * correct type and value for both valid and boundary inputs.
 *
 * @package SureCookie\Tests\Unit\Functions
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Functions\Sanitize;

/**
 * SanitizeTest
 */
class SanitizeTest extends TestCase {

	// -----------------------------------------------------------------------
	// Sanitize::boolean()
	// -----------------------------------------------------------------------

	/**
	 * Truthy values are cast to true.
	 */
	public function test_boolean_returns_true_for_truthy_values(): void {
		$this->assertTrue( Sanitize::boolean( true ) );
		$this->assertTrue( Sanitize::boolean( 1 ) );
		$this->assertTrue( Sanitize::boolean( 'yes' ) );
		$this->assertTrue( Sanitize::boolean( '1' ) );
	}

	/**
	 * Falsy values are cast to false.
	 */
	public function test_boolean_returns_false_for_falsy_values(): void {
		$this->assertFalse( Sanitize::boolean( false ) );
		$this->assertFalse( Sanitize::boolean( 0 ) );
		$this->assertFalse( Sanitize::boolean( '' ) );
		$this->assertFalse( Sanitize::boolean( null ) );
	}

	/**
	 * Return value is always a boolean.
	 */
	public function test_boolean_always_returns_bool_type(): void {
		$this->assertIsBool( Sanitize::boolean( 'anything' ) );
		$this->assertIsBool( Sanitize::boolean( 0 ) );
	}

	// -----------------------------------------------------------------------
	// Sanitize::integer()
	// -----------------------------------------------------------------------

	/**
	 * Positive integers are returned unchanged.
	 */
	public function test_integer_returns_positive_integer_unchanged(): void {
		$this->assertSame( 42, Sanitize::integer( 42 ) );
	}

	/**
	 * Negative integers are converted to their absolute value.
	 */
	public function test_integer_converts_negative_to_absolute(): void {
		$this->assertSame( 5, Sanitize::integer( -5 ) );
	}

	/**
	 * Float values are truncated to integer.
	 */
	public function test_integer_truncates_float_to_int(): void {
		$this->assertSame( 3, Sanitize::integer( 3.9 ) );
	}

	/**
	 * Numeric strings are converted to integers.
	 */
	public function test_integer_converts_numeric_string(): void {
		$this->assertSame( 7, Sanitize::integer( '7' ) );
	}

	/**
	 * Non-numeric values are returned as zero.
	 */
	public function test_integer_returns_zero_for_non_numeric(): void {
		$this->assertSame( 0, Sanitize::integer( 'text' ) );
		$this->assertSame( 0, Sanitize::integer( null ) );
	}

	/**
	 * Return value is always an integer type.
	 */
	public function test_integer_always_returns_int_type(): void {
		$this->assertIsInt( Sanitize::integer( '99' ) );
	}

	// -----------------------------------------------------------------------
	// Sanitize::text()
	// -----------------------------------------------------------------------

	/**
	 * A non-empty string is returned as-is (the test stub returns the value unchanged).
	 */
	public function test_text_returns_non_empty_string(): void {
		$this->assertSame( 'Hello World', Sanitize::text( 'Hello World' ) );
	}

	/**
	 * An empty string after sanitization results in an empty string.
	 */
	public function test_text_returns_empty_string_for_empty_input(): void {
		$this->assertSame( '', Sanitize::text( '' ) );
	}

	// -----------------------------------------------------------------------
	// Sanitize::array()
	// -----------------------------------------------------------------------

	/**
	 * An empty array is returned as an empty array.
	 */
	public function test_array_returns_empty_array_for_empty_input(): void {
		$this->assertSame( [], Sanitize::array( [] ) );
	}

	/**
	 * String values in the array are sanitized (stub returns them unchanged).
	 */
	public function test_array_sanitizes_string_values(): void {
		$input    = [ 'key' => 'value', 'another' => 'data' ];
		$result   = Sanitize::array( $input );
		$this->assertIsArray( $result );
		$this->assertArrayHasKey( 'key', $result );
		$this->assertSame( 'value', $result['key'] );
	}

	/**
	 * Nested arrays are sanitized recursively.
	 */
	public function test_array_handles_nested_arrays(): void {
		$input  = [
			'level1' => [
				'level2' => 'nested_value',
			],
		];
		$result = Sanitize::array( $input );
		$this->assertIsArray( $result['level1'] );
		$this->assertSame( 'nested_value', $result['level1']['level2'] );
	}

	/**
	 * Numeric-indexed arrays are supported.
	 */
	public function test_array_handles_numeric_keys(): void {
		$input  = [ 'foo', 'bar', 'baz' ];
		$result = Sanitize::array( $input );
		$this->assertCount( 3, $result );
		$this->assertSame( 'foo', $result[0] );
	}

	// -----------------------------------------------------------------------
	// Sanitize::email()
	// -----------------------------------------------------------------------

	/**
	 * A valid email address is returned unchanged.
	 */
	public function test_email_returns_valid_email(): void {
		$email = 'user@example.com';
		$this->assertSame( $email, Sanitize::email( $email ) );
	}

	/**
	 * An invalid email address returns an empty string.
	 */
	public function test_email_returns_empty_string_for_invalid_email(): void {
		$this->assertSame( '', Sanitize::email( 'not-an-email' ) );
		$this->assertSame( '', Sanitize::email( 'missing@' ) );
		$this->assertSame( '', Sanitize::email( '' ) );
	}

	/**
	 * Return value is always a string.
	 */
	public function test_email_always_returns_string_type(): void {
		$this->assertIsString( Sanitize::email( 'user@example.com' ) );
		$this->assertIsString( Sanitize::email( 'invalid' ) );
	}
}
