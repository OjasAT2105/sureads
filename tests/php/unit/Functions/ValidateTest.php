<?php
/**
 * Tests for SureCookie\Inc\Functions\Validate
 *
 * Covers all static helper methods in the Validate class, which provide
 * lightweight value-type checks used throughout the plugin.
 *
 * @package SureCookie\Tests\Unit\Functions
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Functions\Validate;

/**
 * ValidateTest
 */
class ValidateTest extends TestCase {

	// -----------------------------------------------------------------------
	// Validate::string()
	// -----------------------------------------------------------------------

	/**
	 * Returns the value when it is a non-empty string.
	 */
	public function test_string_returns_value_for_non_empty_string(): void {
		$this->assertSame( 'hello', Validate::string( 'hello' ) );
	}

	/**
	 * Returns an empty string when the value is itself an empty string.
	 */
	public function test_string_returns_empty_string_for_empty_string_input(): void {
		$this->assertSame( '', Validate::string( '' ) );
	}

	/**
	 * Returns the provided default when the value is not a string.
	 */
	public function test_string_returns_default_for_non_string_value(): void {
		$this->assertSame( 'default', Validate::string( 123, 'default' ) );
		$this->assertSame( 'default', Validate::string( null, 'default' ) );
		$this->assertSame( 'default', Validate::string( [], 'default' ) );
		$this->assertSame( 'default', Validate::string( true, 'default' ) );
	}

	/**
	 * Returns the empty-string default when none is provided and value is not a string.
	 */
	public function test_string_returns_empty_default_when_no_default_given(): void {
		$this->assertSame( '', Validate::string( 42 ) );
	}

	// -----------------------------------------------------------------------
	// Validate::not_empty()
	// -----------------------------------------------------------------------

	/**
	 * Returns the value when it is not empty.
	 */
	public function test_not_empty_returns_truthy_value(): void {
		$this->assertSame( 'text', Validate::not_empty( 'text' ) );
		$this->assertSame( [ 'a' ], Validate::not_empty( [ 'a' ] ) );
		$this->assertSame( 1, Validate::not_empty( 1 ) );
	}

	/**
	 * Returns the default when the value is empty.
	 */
	public function test_not_empty_returns_default_for_empty_value(): void {
		$this->assertSame( 'fallback', Validate::not_empty( '', 'fallback' ) );
		$this->assertSame( 'fallback', Validate::not_empty( null, 'fallback' ) );
		$this->assertSame( 'fallback', Validate::not_empty( [], 'fallback' ) );
		$this->assertSame( 'fallback', Validate::not_empty( 0, 'fallback' ) );
	}

	/**
	 * Returns the empty-string default when none is provided.
	 */
	public function test_not_empty_returns_empty_string_default_when_unspecified(): void {
		$this->assertSame( '', Validate::not_empty( '' ) );
	}

	// -----------------------------------------------------------------------
	// Validate::array()
	// -----------------------------------------------------------------------

	/**
	 * Returns the value when it is a plain array.
	 */
	public function test_array_returns_value_for_array_input(): void {
		$input = [ 'key' => 'value' ];
		$this->assertSame( $input, Validate::array( $input ) );
	}

	/**
	 * Returns the value for an empty array (empty array is still an array).
	 */
	public function test_array_returns_empty_array_for_empty_array_input(): void {
		$this->assertSame( [], Validate::array( [] ) );
	}

	/**
	 * Returns the default when the value is not an array.
	 */
	public function test_array_returns_default_for_non_array_value(): void {
		$default = [ 'default_key' => 'default_value' ];
		$this->assertSame( $default, Validate::array( 'not an array', $default ) );
		$this->assertSame( $default, Validate::array( 42, $default ) );
		$this->assertSame( $default, Validate::array( null, $default ) );
	}

	/**
	 * Returns the empty-array default when none is provided.
	 */
	public function test_array_returns_empty_array_default_when_unspecified(): void {
		$this->assertSame( [], Validate::array( 'string' ) );
	}

	// -----------------------------------------------------------------------
	// Validate::empty_string()
	// -----------------------------------------------------------------------

	/**
	 * Returns true for an empty string.
	 */
	public function test_empty_string_returns_true_for_empty_string(): void {
		$this->assertTrue( Validate::empty_string( '' ) );
	}

	/**
	 * Returns true for a whitespace-only string.
	 */
	public function test_empty_string_returns_true_for_whitespace_only(): void {
		$this->assertTrue( Validate::empty_string( '   ' ) );
	}

	/**
	 * Returns false for a non-empty string.
	 */
	public function test_empty_string_returns_false_for_non_empty_string(): void {
		$this->assertFalse( Validate::empty_string( 'hello' ) );
	}

	/**
	 * Returns false for boolean values (booleans are not considered empty strings).
	 */
	public function test_empty_string_returns_false_for_booleans(): void {
		$this->assertFalse( Validate::empty_string( true ) );
		$this->assertFalse( Validate::empty_string( false ) );
	}

	/**
	 * Returns true for an empty array.
	 */
	public function test_empty_string_returns_true_for_empty_array(): void {
		$this->assertTrue( Validate::empty_string( [] ) );
	}

	/**
	 * Returns false for a non-empty array.
	 */
	public function test_empty_string_returns_false_for_non_empty_array(): void {
		$this->assertFalse( Validate::empty_string( [ 1, 2 ] ) );
	}

	// -----------------------------------------------------------------------
	// Validate::is_null()
	// -----------------------------------------------------------------------

	/**
	 * Returns true when the value is null.
	 */
	public function test_is_null_returns_true_for_null(): void {
		$this->assertTrue( Validate::is_null( null ) );
	}

	/**
	 * Returns false when the value is not null.
	 */
	public function test_is_null_returns_false_for_non_null_values(): void {
		$this->assertFalse( Validate::is_null( '' ) );
		$this->assertFalse( Validate::is_null( 0 ) );
		$this->assertFalse( Validate::is_null( false ) );
		$this->assertFalse( Validate::is_null( [] ) );
	}
}
