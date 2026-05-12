<?php
/**
 * Tests for SureCookie\Inc\Modules\Auth\Controller
 *
 * Covers the security-critical `save_auth()` flow:
 *  - Malformed base64 input.
 *  - Too-short payloads (below IV length).
 *  - Missing transient (no key available).
 *  - Successful decrypt consumes the transient even if later validation fails.
 *  - Empty / invalid nonce path.
 *  - Missing `user_email` in decrypted payload.
 *  - Happy path persists the auth option.
 *
 * WordPress stubs (get_transient, delete_transient, wp_verify_nonce, etc.) are
 * provided by tests/php/bootstrap.php and tests/php/stubs/wordpress-override.php.
 *
 * @package SureCookie\Tests\Unit\Modules
 * @since   0.0.2
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Modules\Auth\Controller;

/**
 * AuthControllerTest
 */
class AuthControllerTest extends TestCase {

	/**
	 * Singleton under test.
	 *
	 * @var Controller
	 */
	private Controller $controller;

	/**
	 * Fresh state before each test.
	 */
	protected function setUp(): void {
		$this->controller = Controller::get_instance();

		$GLOBALS['__wp_transient_store'] = [];
		$GLOBALS['__wp_options_store']   = [];
		$GLOBALS['__wp_current_user_id'] = 1;
		unset( $GLOBALS['__wp_verify_nonce_return'] );
	}

	/**
	 * Clean up global state so other test classes aren't affected.
	 */
	protected function tearDown(): void {
		unset( $GLOBALS['__wp_verify_nonce_return'] );
		$GLOBALS['__wp_transient_store'] = [];
		$GLOBALS['__wp_current_user_id'] = 0;
	}

	/**
	 * Build a valid `save_auth` payload: base64( iv . ciphertext ).
	 *
	 * @param array<string, mixed> $payload     Plain-text payload to encrypt.
	 * @param string               $key         Encryption key (must match the transient value).
	 * @param string               $method      Cipher method.
	 * @return string URL-safe base64 string.
	 */
	private function build_payload( array $payload, string $key, string $method = 'AES-256-CBC' ): string {
		$iv_length = openssl_cipher_iv_length( $method );
		$iv        = openssl_random_pseudo_bytes( $iv_length );
		$cipher    = openssl_encrypt( (string) wp_json_encode( $payload ), $method, $key, OPENSSL_RAW_DATA, $iv );

		return strtr( base64_encode( $iv . $cipher ), '+/', '-_' );
	}

	// -----------------------------------------------------------------------
	// Input validation
	// -----------------------------------------------------------------------

	public function test_save_auth_returns_error_on_empty_input(): void {
		$result = $this->controller->save_auth( '' );
		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'failed_to_decode', $result->get_error_code() );
	}

	public function test_save_auth_returns_error_on_malformed_base64(): void {
		// Whitespace-only base64 decodes to empty and trips the "failed_to_decode" branch.
		$result = $this->controller->save_auth( '    ' );
		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'failed_to_decode', $result->get_error_code() );
	}

	public function test_save_auth_returns_error_on_payload_below_iv_length(): void {
		// 4-byte payload — shorter than AES-256-CBC's 16-byte IV.
		$short_payload = base64_encode( 'abcd' );

		$result = $this->controller->save_auth( $short_payload );

		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'invalid_data_format', $result->get_error_code() );
	}

	public function test_save_auth_returns_error_when_transient_missing(): void {
		// Valid base64 with IV + ciphertext shape but no transient key stored.
		$iv      = openssl_random_pseudo_bytes( 16 );
		$payload = base64_encode( $iv . 'cipher-bytes-xxxxxxxxxxxxxxxx' );

		$result = $this->controller->save_auth( $payload );

		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'failed_to_decrypt', $result->get_error_code() );
	}

	// -----------------------------------------------------------------------
	// Transient consumption
	// -----------------------------------------------------------------------

	public function test_save_auth_consumes_transient_even_if_nonce_fails(): void {
		$key = str_repeat( 'A', 16 );
		set_transient( 'scap_auth_key_1', $key, 1800 );

		// Decrypt succeeds but nonce verification is forced to fail.
		$GLOBALS['__wp_verify_nonce_return'] = false;

		$data = $this->build_payload(
			[
				'nonce'      => 'forced-fail-nonce',
				'user_email' => 'a@b.test',
			],
			$key
		);

		$result = $this->controller->save_auth( $data );

		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'nonce_verification_failed', $result->get_error_code() );
		$this->assertFalse(
			get_transient( 'scap_auth_key_1' ),
			'Transient must be consumed even when nonce verification later fails.'
		);
	}

	public function test_save_auth_consumes_transient_when_json_decode_fails(): void {
		$key = str_repeat( 'B', 16 );
		set_transient( 'scap_auth_key_1', $key, 1800 );

		// Encrypt a string that is NOT valid JSON so json_decode returns null.
		$method    = 'AES-256-CBC';
		$iv_length = openssl_cipher_iv_length( $method );
		$iv        = openssl_random_pseudo_bytes( $iv_length );
		$cipher    = openssl_encrypt( 'not-valid-json-at-all', $method, $key, OPENSSL_RAW_DATA, $iv );
		$data      = strtr( base64_encode( $iv . $cipher ), '+/', '-_' );

		$result = $this->controller->save_auth( $data );

		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'failed_to_json_decode', $result->get_error_code() );
		$this->assertFalse(
			get_transient( 'scap_auth_key_1' ),
			'Transient must be consumed even when the decrypted payload is not valid JSON.'
		);
	}

	// -----------------------------------------------------------------------
	// Nonce handling
	// -----------------------------------------------------------------------

	public function test_save_auth_fails_when_nonce_is_absent_from_payload(): void {
		$key = str_repeat( 'C', 16 );
		set_transient( 'scap_auth_key_1', $key, 1800 );

		// Payload omits the `nonce` field entirely — this is the null-nonce-bypass case.
		$data = $this->build_payload(
			[ 'user_email' => 'a@b.test' ],
			$key
		);

		$result = $this->controller->save_auth( $data );

		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame(
			'nonce_verification_failed',
			$result->get_error_code(),
			'An absent nonce must be treated as a verification failure, not silently accepted.'
		);
	}

	public function test_save_auth_fails_when_nonce_is_empty_string(): void {
		$key = str_repeat( 'D', 16 );
		set_transient( 'scap_auth_key_1', $key, 1800 );

		$data = $this->build_payload(
			[
				'nonce'      => '',
				'user_email' => 'a@b.test',
			],
			$key
		);

		$result = $this->controller->save_auth( $data );

		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'nonce_verification_failed', $result->get_error_code() );
	}

	// -----------------------------------------------------------------------
	// Business-rule validation
	// -----------------------------------------------------------------------

	public function test_save_auth_fails_when_user_email_is_missing(): void {
		$key = str_repeat( 'E', 16 );
		set_transient( 'scap_auth_key_1', $key, 1800 );

		$data = $this->build_payload(
			[ 'nonce' => 'ok-nonce' ],
			$key
		);

		$result = $this->controller->save_auth( $data );

		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'no_user_email', $result->get_error_code() );
	}

	// -----------------------------------------------------------------------
	// Happy path
	// -----------------------------------------------------------------------

	public function test_save_auth_happy_path_persists_option_and_consumes_transient(): void {
		$key = str_repeat( 'F', 16 );
		set_transient( 'scap_auth_key_1', $key, 1800 );

		$data = $this->build_payload(
			[
				'nonce'      => 'ok-nonce',
				'user_email' => 'admin@example.test',
			],
			$key
		);

		$result = $this->controller->save_auth( $data );

		$this->assertTrue( $result );
		$this->assertFalse( get_transient( 'scap_auth_key_1' ) );

		$saved = get_option( Controller::SETTINGS_KEY );
		$this->assertIsArray( $saved );
		$this->assertSame( 'admin@example.test', $saved['user_email'] );
		$this->assertArrayNotHasKey(
			'nonce',
			$saved,
			'Nonce must be stripped before persisting the auth option.'
		);
	}
}
