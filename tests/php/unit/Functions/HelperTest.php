<?php
/**
 * Tests for SureCookie\Inc\Functions\Helper
 *
 * Verifies development-mode detection, HTML entity decoding, agent URL
 * resolution, and Pro activation status.
 *
 * @package SureCookie\Tests\Unit\Functions
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Functions\Helper;

/**
 * HelperTest
 */
class HelperTest extends TestCase {

	// -----------------------------------------------------------------------
	// Helper::is_development_mode()
	// -----------------------------------------------------------------------

	/**
	 * Returns false when SURECOOKIE_DEVELOPMENT_MODE is not defined.
	 * (Constant is defined as false in the bootstrap for this test run.)
	 */
	public function test_is_development_mode_returns_false_when_disabled(): void {
		// SURECOOKIE_DEVELOPMENT_MODE is defined as false in the test bootstrap.
		$this->assertFalse( Helper::is_development_mode() );
	}

	// -----------------------------------------------------------------------
	// Helper::decode_html_entities_recursive()
	// -----------------------------------------------------------------------

	/**
	 * HTML entities in a plain string are decoded.
	 */
	public function test_decode_html_entities_recursive_decodes_string(): void {
		$encoded = 'Hello &amp; World &lt;tag&gt;';
		$decoded = Helper::decode_html_entities_recursive( $encoded );
		$this->assertSame( 'Hello & World <tag>', $decoded );
	}

	/**
	 * Entities in a flat array of strings are decoded.
	 */
	public function test_decode_html_entities_recursive_decodes_flat_array(): void {
		$input  = [
			'a' => 'Tom &amp; Jerry',
			'b' => 'Hello &lt;World&gt;',
		];
		$result = Helper::decode_html_entities_recursive( $input );
		$this->assertSame( 'Tom & Jerry', $result['a'] );
		$this->assertSame( 'Hello <World>', $result['b'] );
	}

	/**
	 * Entities in a nested array are decoded recursively.
	 */
	public function test_decode_html_entities_recursive_decodes_nested_array(): void {
		$input  = [
			'level1' => [
				'level2' => '&quot;quoted&quot;',
			],
		];
		$result = Helper::decode_html_entities_recursive( $input );
		$this->assertSame( '"quoted"', $result['level1']['level2'] );
	}

	/**
	 * Entities in object properties are decoded.
	 */
	public function test_decode_html_entities_recursive_decodes_object(): void {
		$obj       = new stdClass();
		$obj->text = 'Caf&eacute;';
		$result    = Helper::decode_html_entities_recursive( $obj );
		$this->assertSame( 'Café', $result->text );
	}

	/**
	 * Non-string scalar values (int, float, bool, null) are returned unchanged.
	 */
	public function test_decode_html_entities_recursive_passes_through_non_string_scalars(): void {
		$this->assertSame( 42, Helper::decode_html_entities_recursive( 42 ) );
		$this->assertSame( 3.14, Helper::decode_html_entities_recursive( 3.14 ) );
		$this->assertTrue( Helper::decode_html_entities_recursive( true ) );
		$this->assertNull( Helper::decode_html_entities_recursive( null ) );
	}

	/**
	 * A string with no entities is returned unchanged.
	 */
	public function test_decode_html_entities_recursive_returns_plain_string_unchanged(): void {
		$this->assertSame( 'No entities here', Helper::decode_html_entities_recursive( 'No entities here' ) );
	}

	// -----------------------------------------------------------------------
	// Helper::get_agent_app_url()
	// -----------------------------------------------------------------------

	/**
	 * Returns the default URL (with trailing slash) when no constant override exists.
	 */
	public function test_get_agent_app_url_returns_default_url(): void {
		$url = Helper::get_agent_app_url();
		$this->assertSame( 'https://library.surecookie.com/', $url );
	}

	/**
	 * The returned URL always ends with a trailing slash.
	 */
	public function test_get_agent_app_url_has_trailing_slash(): void {
		$url = Helper::get_agent_app_url();
		$this->assertStringEndsWith( '/', $url );
	}

	/**
	 * The returned URL is a valid HTTPS URL.
	 */
	public function test_get_agent_app_url_is_valid_url(): void {
		$url = Helper::get_agent_app_url();
		$this->assertNotEmpty( filter_var( $url, FILTER_VALIDATE_URL ) );
	}

	// -----------------------------------------------------------------------
	// Helper::is_pro_active()
	// -----------------------------------------------------------------------

	/**
	 * Returns false when the SURECOOKIE_PRO_VERSION constant is not defined.
	 */
	public function test_is_pro_active_returns_false_when_not_defined(): void {
		// SURECOOKIE_PRO_VERSION is not defined in the test environment.
		$this->assertFalse( Helper::is_pro_active() );
	}

	// -----------------------------------------------------------------------
	// Helper::get_website_url()
	// -----------------------------------------------------------------------

	/**
	 * Returns the base website URL when called with no arguments.
	 */
	public function test_get_website_url_returns_base_url(): void {
		$url = Helper::get_website_url();
		$this->assertSame( 'https://surecookie.com/', $url );
	}

	/**
	 * Appends the trail segment to the base URL.
	 */
	public function test_get_website_url_appends_trail(): void {
		$url = Helper::get_website_url( 'pricing/' );
		$this->assertStringStartsWith( 'https://surecookie.com/pricing/', $url );
	}

	/**
	 * Trails with or without a leading slash produce identical URLs.
	 */
	public function test_get_website_url_strips_leading_slash(): void {
		$without_slash = Helper::get_website_url( 'pricing/' );
		$with_slash    = Helper::get_website_url( '/pricing/' );
		$this->assertSame( $without_slash, $with_slash );
	}

	/**
	 * The returned URL is a syntactically valid URL.
	 */
	public function test_get_website_url_returns_valid_url(): void {
		$url = Helper::get_website_url( 'pricing/' );
		$this->assertNotEmpty( filter_var( $url, FILTER_VALIDATE_URL ) );
	}
}
