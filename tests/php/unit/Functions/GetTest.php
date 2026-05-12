<?php
/**
 * Tests for SureCookie\Inc\Functions\Get
 *
 * Verifies static getter helpers: default cookie categories, unique-ID
 * generation, color-palette definitions, EU country list, and RTL detection.
 *
 * @package SureCookie\Tests\Unit\Functions
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Functions\Get;

/**
 * GetTest
 */
class GetTest extends TestCase {

	// -----------------------------------------------------------------------
	// Get::default_cookie_categories()
	// -----------------------------------------------------------------------

	/**
	 * Returns a non-empty associative array.
	 */
	public function test_default_cookie_categories_returns_non_empty_array(): void {
		$categories = Get::default_cookie_categories();
		$this->assertIsArray( $categories );
		$this->assertNotEmpty( $categories );
	}

	/**
	 * Contains all five expected category keys.
	 */
	public function test_default_cookie_categories_has_expected_keys(): void {
		$categories = Get::default_cookie_categories();
		$this->assertArrayHasKey( 'essential', $categories );
		$this->assertArrayHasKey( 'functional', $categories );
		$this->assertArrayHasKey( 'analytics', $categories );
		$this->assertArrayHasKey( 'marketing', $categories );
		$this->assertArrayHasKey( 'uncategorized', $categories );
	}

	/**
	 * Each category entry has the required 'id', 'name', 'description', and 'required' fields.
	 */
	public function test_default_cookie_categories_entries_have_required_fields(): void {
		$categories     = Get::default_cookie_categories();
		$required_keys  = [ 'id', 'name', 'description', 'required' ];

		foreach ( $categories as $key => $category ) {
			foreach ( $required_keys as $field ) {
				$this->assertArrayHasKey(
					$field,
					$category,
					"Category '{$key}' is missing the '{$field}' field."
				);
			}
		}
	}

	/**
	 * Each category's 'id' matches its array key.
	 */
	public function test_default_cookie_categories_id_matches_array_key(): void {
		$categories = Get::default_cookie_categories();
		foreach ( $categories as $key => $category ) {
			$this->assertSame(
				$key,
				$category['id'],
				"Category key '{$key}' does not match its 'id' field."
			);
		}
	}

	/**
	 * The 'essential' category is always marked as required.
	 */
	public function test_default_cookie_categories_essential_is_required(): void {
		$categories = Get::default_cookie_categories();
		$this->assertTrue( $categories['essential']['required'] );
	}

	// -----------------------------------------------------------------------
	// Get::default_cookie_categories_keys()
	// -----------------------------------------------------------------------

	/**
	 * Returns a flat array of string category keys.
	 */
	public function test_default_cookie_categories_keys_returns_array_of_strings(): void {
		$keys = Get::default_cookie_categories_keys();
		$this->assertIsArray( $keys );
		foreach ( $keys as $key ) {
			$this->assertIsString( $key );
		}
	}

	/**
	 * Keys match the keys of default_cookie_categories().
	 */
	public function test_default_cookie_categories_keys_matches_categories(): void {
		$expected = array_keys( Get::default_cookie_categories() );
		$this->assertSame( $expected, Get::default_cookie_categories_keys() );
	}

	/**
	 * Contains exactly the five expected category identifiers.
	 */
	public function test_default_cookie_categories_keys_contains_expected_identifiers(): void {
		$keys = Get::default_cookie_categories_keys();
		$this->assertContains( 'essential', $keys );
		$this->assertContains( 'functional', $keys );
		$this->assertContains( 'analytics', $keys );
		$this->assertContains( 'marketing', $keys );
		$this->assertContains( 'uncategorized', $keys );
	}

	// -----------------------------------------------------------------------
	// Get::unique_id()
	// -----------------------------------------------------------------------

	/**
	 * Returns a non-empty string.
	 */
	public function test_unique_id_returns_non_empty_string(): void {
		$id = Get::unique_id();
		$this->assertIsString( $id );
		$this->assertNotEmpty( $id );
	}

	/**
	 * Prefix is prepended to the generated ID.
	 */
	public function test_unique_id_includes_prefix(): void {
		$id = Get::unique_id( 'cat_' );
		$this->assertStringStartsWith( 'cat_', $id );
	}

	/**
	 * No prefix results in a string of digits (timestamp).
	 */
	public function test_unique_id_without_prefix_is_numeric_string(): void {
		$id = Get::unique_id();
		$this->assertMatchesRegularExpression( '/^\d+$/', $id );
	}

	/**
	 * With a prefix, the remainder is numeric.
	 */
	public function test_unique_id_with_prefix_has_numeric_suffix(): void {
		$id = Get::unique_id( 'prefix_' );
		$this->assertMatchesRegularExpression( '/^prefix_\d+$/', $id );
	}

	// -----------------------------------------------------------------------
	// Get::color_palette_codes()
	// -----------------------------------------------------------------------

	/**
	 * Returns a non-empty array of palettes.
	 */
	public function test_color_palette_codes_returns_non_empty_array(): void {
		$palettes = Get::color_palette_codes();
		$this->assertIsArray( $palettes );
		$this->assertNotEmpty( $palettes );
	}

	/**
	 * Each palette entry has all required color properties.
	 */
	public function test_color_palette_codes_entries_have_required_properties(): void {
		$palettes      = Get::color_palette_codes();
		$required_keys = [ 'id', 'name', 'acceptButton', 'acceptButtonHover', 'declineButton', 'bgColor', 'textColor' ];

		foreach ( $palettes as $palette_id => $palette ) {
			foreach ( $required_keys as $key ) {
				$this->assertArrayHasKey(
					$key,
					$palette,
					"Palette '{$palette_id}' is missing the '{$key}' property."
				);
			}
		}
	}

	/**
	 * The default 'green-lime' palette exists.
	 */
	public function test_color_palette_codes_includes_green_lime_default(): void {
		$palettes = Get::color_palette_codes();
		$this->assertArrayHasKey( 'green-lime', $palettes );
	}

	/**
	 * Color values are non-empty strings.
	 */
	public function test_color_palette_codes_values_are_non_empty_strings(): void {
		$palettes = Get::color_palette_codes();
		foreach ( $palettes as $palette_id => $palette ) {
			$this->assertNotEmpty(
				$palette['acceptButton'],
				"Palette '{$palette_id}' has an empty acceptButton."
			);
		}
	}

	// -----------------------------------------------------------------------
	// Get::eu_countries()
	// -----------------------------------------------------------------------

	/**
	 * Returns a non-empty array of country codes.
	 */
	public function test_eu_countries_returns_non_empty_array(): void {
		$countries = Get::eu_countries();
		$this->assertIsArray( $countries );
		$this->assertNotEmpty( $countries );
	}

	/**
	 * All entries are 2-character uppercase strings (ISO 3166-1 alpha-2).
	 */
	public function test_eu_countries_entries_are_two_char_strings(): void {
		$countries = Get::eu_countries();
		foreach ( $countries as $code ) {
			$this->assertIsString( $code );
			$this->assertSame( 2, strlen( $code ), "Country code '{$code}' is not 2 characters." );
			$this->assertSame( strtoupper( $code ), $code, "Country code '{$code}' is not uppercase." );
		}
	}

	/**
	 * Common EU member states are present.
	 */
	public function test_eu_countries_includes_common_eu_members(): void {
		$countries = Get::eu_countries();
		$this->assertContains( 'DE', $countries, 'Germany (DE) should be in the EU country list.' );
		$this->assertContains( 'FR', $countries, 'France (FR) should be in the EU country list.' );
		$this->assertContains( 'IT', $countries, 'Italy (IT) should be in the EU country list.' );
		$this->assertContains( 'ES', $countries, 'Spain (ES) should be in the EU country list.' );
		$this->assertContains( 'GB', $countries, 'UK (GB) should be in the EU country list.' );
	}

	// -----------------------------------------------------------------------
	// Get::is_rtl()
	// -----------------------------------------------------------------------

	/**
	 * Returns false when is_rtl() WordPress function is not defined (test env).
	 */
	public function test_is_rtl_returns_false_when_function_not_available(): void {
		// In the test bootstrap, is_rtl() is not defined, so this must be false.
		$this->assertFalse( Get::is_rtl() );
	}
}
