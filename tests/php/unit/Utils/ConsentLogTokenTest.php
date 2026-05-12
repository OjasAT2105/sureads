<?php
/**
 * Tests for the consent-log token primitive in SureCookie\Inc\Utils\LocalizeData.
 *
 * Stateless HMAC over a 1-hour bucket index, scoped per blog id, signed with
 * wp_salt('auth'). Validation accepts the current bucket and the 23 prior
 * buckets so cached HTML survives token rotation.
 *
 * @package SureCookie\Tests\Unit\Utils
 * @since   x.x.x
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Utils\LocalizeData;

if ( ! function_exists( 'wp_salt' ) ) {
	/**
	 * Stub: wp_salt — deterministic per-context salt for tests.
	 *
	 * @param string $scheme Salt scheme.
	 * @return string
	 */
	function wp_salt( string $scheme = 'auth' ): string {
		return 'test-salt-' . $scheme;
	}
}

if ( ! function_exists( 'get_current_blog_id' ) ) {
	/**
	 * Stub: get_current_blog_id — honors a global override for multisite tests.
	 *
	 * @return int
	 */
	function get_current_blog_id(): int {
		return isset( $GLOBALS['__wp_current_blog_id'] ) ? (int) $GLOBALS['__wp_current_blog_id'] : 1;
	}
}

/**
 * ConsentLogTokenTest
 */
class ConsentLogTokenTest extends TestCase {

	/**
	 * Reset multisite-id override between tests.
	 */
	protected function setUp(): void {
		parent::setUp();
		unset( $GLOBALS['__wp_current_blog_id'] );
	}

	/**
	 * Sign an arbitrary bucket using the same private logic as the class.
	 *
	 * @param int $bucket Bucket index.
	 * @return string
	 */
	private function token_for_bucket( int $bucket ): string {
		$method = new ReflectionMethod( LocalizeData::class, 'consent_log_token_for_bucket' );
		$method->setAccessible( true );
		return (string) $method->invoke( null, $bucket );
	}

	/**
	 * Current bucket index as the class computes it.
	 */
	private function current_bucket(): int {
		$method = new ReflectionMethod( LocalizeData::class, 'current_consent_log_bucket' );
		$method->setAccessible( true );
		return (int) $method->invoke( null );
	}

	// -----------------------------------------------------------------------
	// Happy path.
	// -----------------------------------------------------------------------

	/**
	 * A token freshly returned by get_consent_log_token() must validate.
	 */
	public function test_freshly_issued_token_validates(): void {
		$token = LocalizeData::get_consent_log_token();
		$this->assertTrue( LocalizeData::is_valid_consent_log_token( $token ) );
	}

	/**
	 * Token format is a hex SHA-256 (64 chars).
	 */
	public function test_token_is_hex_sha256(): void {
		$token = LocalizeData::get_consent_log_token();
		$this->assertSame( 64, strlen( $token ) );
		$this->assertMatchesRegularExpression( '/^[0-9a-f]{64}$/', $token );
	}

	// -----------------------------------------------------------------------
	// Rejection cases.
	// -----------------------------------------------------------------------

	/**
	 * Empty string is always rejected.
	 */
	public function test_empty_token_rejected(): void {
		$this->assertFalse( LocalizeData::is_valid_consent_log_token( '' ) );
	}

	/**
	 * Random unrelated string is rejected.
	 */
	public function test_garbage_token_rejected(): void {
		$this->assertFalse( LocalizeData::is_valid_consent_log_token( str_repeat( 'a', 64 ) ) );
	}

	// -----------------------------------------------------------------------
	// Acceptance window — current bucket and up to 23 prior buckets.
	// -----------------------------------------------------------------------

	/**
	 * A token signed for the oldest accepted bucket (current − 23) still validates.
	 */
	public function test_token_from_oldest_accepted_bucket_validates(): void {
		$old = $this->token_for_bucket( $this->current_bucket() - 23 );
		$this->assertTrue( LocalizeData::is_valid_consent_log_token( $old ) );
	}

	/**
	 * One bucket past the window (current − 24) is rejected.
	 */
	public function test_token_just_outside_window_rejected(): void {
		$expired = $this->token_for_bucket( $this->current_bucket() - 24 );
		$this->assertFalse( LocalizeData::is_valid_consent_log_token( $expired ) );
	}

	/**
	 * Future-bucket tokens are rejected (clock-skew / forgery defense).
	 */
	public function test_future_bucket_rejected(): void {
		$future = $this->token_for_bucket( $this->current_bucket() + 1 );
		$this->assertFalse( LocalizeData::is_valid_consent_log_token( $future ) );
	}

	// -----------------------------------------------------------------------
	// Multisite scoping — token from another blog id must NOT validate locally.
	// -----------------------------------------------------------------------

	/**
	 * Tokens are bound to the current blog id; a token issued on blog 2 is
	 * rejected when the current request runs against blog 1.
	 */
	public function test_token_from_other_blog_id_rejected(): void {
		$GLOBALS['__wp_current_blog_id'] = 2;
		$other_blog_token                = LocalizeData::get_consent_log_token();

		$GLOBALS['__wp_current_blog_id'] = 1;
		$this->assertFalse(
			LocalizeData::is_valid_consent_log_token( $other_blog_token ),
			'A token minted on a sub-site must not validate on a different sub-site.'
		);
	}

	/**
	 * Same-blog tokens still validate (sanity check the multisite branch
	 * does not regress single-site behaviour).
	 */
	public function test_token_validates_within_same_blog_id(): void {
		$GLOBALS['__wp_current_blog_id'] = 7;
		$token                           = LocalizeData::get_consent_log_token();
		$this->assertTrue( LocalizeData::is_valid_consent_log_token( $token ) );
	}
}
