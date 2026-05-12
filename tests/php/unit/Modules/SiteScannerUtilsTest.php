<?php
/**
 * Tests for SureCookie\Inc\Modules\SiteScanner\Utils
 *
 * Covers the pure string and filter-based helpers:
 *   - get_site_url()        — HTTP→HTTPS upgrade + trailing slash
 *   - generate_site_id()    — deterministic 32-char SHA-256 prefix
 *   - get_plan()            — filter pass-through (default 'free')
 *   - get_max_scan_pages()  — filter pass-through (default 5)
 *
 * The global WP function get_site_url() is stubbed in bootstrap.php to
 * return 'http://example.com', and apply_filters() passes values through.
 *
 * @package SureCookie\Tests\Unit\Modules
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Modules\SiteScanner\Utils;

/**
 * SiteScannerUtilsTest
 */
class SiteScannerUtilsTest extends TestCase {

	// -----------------------------------------------------------------------
	// Utils::get_site_url()
	// -----------------------------------------------------------------------

	/**
	 * HTTP is upgraded to HTTPS.
	 */
	public function test_get_site_url_upgrades_http_to_https(): void {
		$url = Utils::get_site_url();
		$this->assertStringStartsWith( 'https://', $url );
	}

	/**
	 * Returned URL has a trailing slash.
	 */
	public function test_get_site_url_has_trailing_slash(): void {
		$url = Utils::get_site_url();
		$this->assertStringEndsWith( '/', $url );
	}

	/**
	 * Returned URL is a non-empty string.
	 */
	public function test_get_site_url_returns_non_empty_string(): void {
		$this->assertNotEmpty( Utils::get_site_url() );
	}

	/**
	 * URL uses the expected example.com host from our stub.
	 */
	public function test_get_site_url_uses_stub_host(): void {
		$this->assertStringContainsString( 'example.com', Utils::get_site_url() );
	}

	/**
	 * URL does not contain 'http://' (only https).
	 */
	public function test_get_site_url_no_plain_http(): void {
		$this->assertStringNotContainsString( 'http://', Utils::get_site_url() );
	}

	// -----------------------------------------------------------------------
	// Utils::generate_site_id()
	// -----------------------------------------------------------------------

	/**
	 * Site ID is exactly 32 hexadecimal characters.
	 */
	public function test_generate_site_id_is_32_chars(): void {
		$id = Utils::generate_site_id();
		$this->assertSame( 32, strlen( $id ) );
	}

	/**
	 * Site ID contains only hexadecimal characters.
	 */
	public function test_generate_site_id_is_hex(): void {
		$id = Utils::generate_site_id();
		$this->assertMatchesRegularExpression( '/^[0-9a-f]{32}$/', $id );
	}

	/**
	 * Site ID is deterministic — identical for the same URL.
	 */
	public function test_generate_site_id_is_deterministic(): void {
		$this->assertSame( Utils::generate_site_id(), Utils::generate_site_id() );
	}

	/**
	 * Site ID matches the expected SHA-256 prefix for the stubbed URL.
	 */
	public function test_generate_site_id_matches_expected_hash(): void {
		$site_url = Utils::get_site_url();
		$expected = substr( hash( 'sha256', $site_url ), 0, 32 );
		$this->assertSame( $expected, Utils::generate_site_id() );
	}

	// -----------------------------------------------------------------------
	// Utils::get_plan()
	// -----------------------------------------------------------------------

	/**
	 * Default plan is 'free' (apply_filters pass-through in tests).
	 */
	public function test_get_plan_returns_free_by_default(): void {
		$this->assertSame( 'free', Utils::get_plan() );
	}

	/**
	 * Return value is a string.
	 */
	public function test_get_plan_returns_string(): void {
		$this->assertIsString( Utils::get_plan() );
	}

	// -----------------------------------------------------------------------
	// Utils::get_max_scan_pages()
	// -----------------------------------------------------------------------

	/**
	 * Default max scan pages is 5 (apply_filters pass-through in tests).
	 */
	public function test_get_max_scan_pages_returns_five(): void {
		$this->assertSame( 5, Utils::get_max_scan_pages() );
	}

	/**
	 * Return value is an integer.
	 */
	public function test_get_max_scan_pages_returns_int(): void {
		$this->assertIsInt( Utils::get_max_scan_pages() );
	}

	/**
	 * Default max pages is positive.
	 */
	public function test_get_max_scan_pages_is_positive(): void {
		$this->assertGreaterThan( 0, Utils::get_max_scan_pages() );
	}
}
