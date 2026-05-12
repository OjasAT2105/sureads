<?php
/**
 * Tests for SureCookie\Inc\API\ConsentLogs::validate_origin().
 *
 * The permission gate requires a valid consent_log_token on every request
 * (defense in depth) and additionally enforces same-origin when Referer or
 * Origin headers are present.
 *
 * @package SureCookie\Tests\Unit\Api
 * @since   x.x.x
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\API\ConsentLogs;
use SureCookie\Inc\Utils\LocalizeData;

// ---------------------------------------------------------------------------
// Minimal WP REST stubs needed to load Base + ConsentLogs.
// ---------------------------------------------------------------------------
if ( ! class_exists( 'WP_REST_Controller' ) ) {
	abstract class WP_REST_Controller { // phpcs:ignore
	}
}

if ( ! class_exists( 'WP_REST_Server' ) ) {
	class WP_REST_Server { // phpcs:ignore
		public const READABLE   = 'GET';
		public const CREATABLE  = 'POST';
		public const DELETABLE  = 'DELETE';
		public const EDITABLE   = 'POST, PUT, PATCH';
	}
}

if ( ! function_exists( 'wp_salt' ) ) {
	/**
	 * @param string $scheme Salt scheme.
	 * @return string
	 */
	function wp_salt( string $scheme = 'auth' ): string {
		return 'test-salt-' . $scheme;
	}
}

if ( ! function_exists( 'get_current_blog_id' ) ) {
	/** @return int */
	function get_current_blog_id(): int {
		return isset( $GLOBALS['__wp_current_blog_id'] ) ? (int) $GLOBALS['__wp_current_blog_id'] : 1;
	}
}

if ( ! function_exists( 'sanitize_text_field' ) ) {
	/**
	 * @param string $str Input.
	 * @return string
	 */
	function sanitize_text_field( string $str ): string {
		return trim( strip_tags( $str ) );
	}
}

/**
 * Minimal WP_REST_Request stub — only the two methods validate_origin reads.
 */
if ( ! class_exists( 'WP_REST_Request' ) ) {
	class WP_REST_Request { // phpcs:ignore
		/** @var array<string,string> */
		private $headers = [];
		/** @var array<string,mixed> */
		private $params = [];

		/**
		 * @param array<string,string> $headers Header map (lowercase keys).
		 * @param array<string,mixed>  $params  Param map.
		 */
		public function __construct( array $headers = [], array $params = [] ) {
			$this->headers = array_change_key_case( $headers, CASE_LOWER );
			$this->params  = $params;
		}

		/**
		 * @param string $name Header name.
		 * @return string|null
		 */
		public function get_header( string $name ) {
			return $this->headers[ strtolower( $name ) ] ?? null;
		}

		/**
		 * @param string $name Param name.
		 * @return mixed
		 */
		public function get_param( string $name ) {
			return $this->params[ $name ] ?? null;
		}
	}
}

/**
 * ConsentLogsValidateOriginTest
 */
class ConsentLogsValidateOriginTest extends TestCase {

	/**
	 * Build a request with a freshly issued (valid) token.
	 *
	 * @param array<string,string> $headers Header overrides.
	 * @return WP_REST_Request
	 */
	private function request_with_valid_token( array $headers = [] ): WP_REST_Request {
		return new WP_REST_Request(
			$headers,
			[ 'consent_log_token' => LocalizeData::get_consent_log_token() ]
		);
	}

	// -----------------------------------------------------------------------
	// Token gate.
	// -----------------------------------------------------------------------

	/**
	 * Missing token → WP_Error 403 even when other conditions would pass.
	 */
	public function test_missing_token_returns_invalid_token_error(): void {
		$request = new WP_REST_Request(
			[ 'referer' => 'http://example.com/' ],
			[]
		);

		$result = ConsentLogs::get_instance()->validate_origin( $request );

		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'surecookie_invalid_token', $result->get_error_code() );
	}

	/**
	 * Garbage token → WP_Error 403.
	 */
	public function test_invalid_token_returns_invalid_token_error(): void {
		$request = new WP_REST_Request(
			[ 'referer' => 'http://example.com/' ],
			[ 'consent_log_token' => str_repeat( 'a', 64 ) ]
		);

		$result = ConsentLogs::get_instance()->validate_origin( $request );

		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'surecookie_invalid_token', $result->get_error_code() );
	}

	// -----------------------------------------------------------------------
	// Token valid + headers absent — token alone is sufficient.
	// -----------------------------------------------------------------------

	/**
	 * Valid token with no Referer/Origin → permission granted.
	 *
	 * Covers the "strict privacy tools / no-headers" path.
	 */
	public function test_valid_token_without_headers_passes(): void {
		$request = $this->request_with_valid_token();

		$this->assertTrue( ConsentLogs::get_instance()->validate_origin( $request ) );
	}

	// -----------------------------------------------------------------------
	// Token valid + headers present — host must additionally match.
	// -----------------------------------------------------------------------

	/**
	 * Valid token + same-origin Referer → permission granted.
	 */
	public function test_valid_token_with_matching_referer_passes(): void {
		$request = $this->request_with_valid_token(
			[ 'referer' => 'http://example.com/some-page/' ]
		);

		$this->assertTrue( ConsentLogs::get_instance()->validate_origin( $request ) );
	}

	/**
	 * Valid token + same-origin Origin (no Referer) → permission granted.
	 */
	public function test_valid_token_with_matching_origin_passes(): void {
		$request = $this->request_with_valid_token(
			[ 'origin' => 'http://example.com' ]
		);

		$this->assertTrue( ConsentLogs::get_instance()->validate_origin( $request ) );
	}

	/**
	 * Valid token but cross-origin Referer → WP_Error invalid_origin.
	 *
	 * This is the spoofed-token-replay path the host check exists for.
	 */
	public function test_valid_token_with_cross_origin_referer_rejected(): void {
		$request = $this->request_with_valid_token(
			[ 'referer' => 'https://attacker.example/' ]
		);

		$result = ConsentLogs::get_instance()->validate_origin( $request );

		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'surecookie_invalid_origin', $result->get_error_code() );
	}
}
