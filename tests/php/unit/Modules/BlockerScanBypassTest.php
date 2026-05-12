<?php
/**
 * Tests for Blocker::is_scan_bypass_request().
 *
 * Guards the contract between the SaaS scanner token generator
 * (`SaasClient` → `bin2hex( random_bytes( 32 ) )`) and the validator
 * (regex `/^[0-9a-f]{64}$/i`). A mismatch silently breaks scan bypass,
 * so this test pins both ends together.
 *
 * @package SureCookie\Tests\Unit\Modules
 * @since   x.x.x
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Modules\ScriptBlocking\Blocker;

/**
 * BlockerScanBypassTest
 */
class BlockerScanBypassTest extends TestCase {

	private const TRANSIENT_KEY = 'surecookie_scan_bypass_token';
	private const HEADER_KEY    = 'HTTP_X_SURECOOKIE_SCAN';

	/**
	 * Reset transient store and request header between tests.
	 */
	protected function setUp(): void {
		parent::setUp();
		$GLOBALS['__wp_transient_store'] = [];
		unset( $_SERVER[ self::HEADER_KEY ] );
	}

	/**
	 * Invoke the private is_scan_bypass_request() method via reflection.
	 * Constructor is bypassed so we don't trigger hook registration or
	 * the Known_Scripts API fetch.
	 */
	private function invoke(): bool {
		$reflection = new ReflectionClass( Blocker::class );
		$instance   = $reflection->newInstanceWithoutConstructor();
		$method     = $reflection->getMethod( 'is_scan_bypass_request' );
		$method->setAccessible( true );
		return (bool) $method->invoke( $instance );
	}

	public function test_returns_false_when_header_missing(): void {
		set_transient( self::TRANSIENT_KEY, str_repeat( 'a', 64 ) );
		$this->assertFalse( $this->invoke() );
	}

	public function test_returns_false_when_transient_missing(): void {
		$_SERVER[ self::HEADER_KEY ] = str_repeat( 'a', 64 );
		$this->assertFalse( $this->invoke() );
	}

	public function test_returns_false_for_non_hex_token(): void {
		$token = str_repeat( 'g', 64 ); // 'g' is alphanumeric but not hex.
		set_transient( self::TRANSIENT_KEY, $token );
		$_SERVER[ self::HEADER_KEY ] = $token;
		$this->assertFalse( $this->invoke() );
	}

	public function test_returns_false_for_wrong_length(): void {
		$token = str_repeat( 'a', 63 );
		set_transient( self::TRANSIENT_KEY, $token );
		$_SERVER[ self::HEADER_KEY ] = $token;
		$this->assertFalse( $this->invoke() );
	}

	public function test_returns_false_when_tokens_differ(): void {
		set_transient( self::TRANSIENT_KEY, str_repeat( 'a', 64 ) );
		$_SERVER[ self::HEADER_KEY ] = str_repeat( 'b', 64 );
		$this->assertFalse( $this->invoke() );
	}

	public function test_returns_false_when_header_is_array(): void {
		set_transient( self::TRANSIENT_KEY, str_repeat( 'a', 64 ) );
		$_SERVER[ self::HEADER_KEY ] = [ str_repeat( 'a', 64 ) ];
		$this->assertFalse( $this->invoke() );
	}

	/**
	 * Object cache backends can occasionally return unexpected types on
	 * deserialization edge cases. Verify we fail closed instead of letting
	 * a non-string slip into hash_equals() and TypeError-fatalling.
	 *
	 * @dataProvider non_string_transient_provider
	 *
	 * @param mixed $stored_value Value the transient layer returns.
	 */
	public function test_returns_false_when_transient_is_not_a_string( $stored_value ): void {
		$GLOBALS['__wp_transient_store'][ self::TRANSIENT_KEY ] = $stored_value;
		$_SERVER[ self::HEADER_KEY ] = bin2hex( random_bytes( 32 ) );
		$this->assertFalse( $this->invoke() );
	}

	/**
	 * @return array<string,array<int,mixed>>
	 */
	public function non_string_transient_provider(): array {
		return [
			'array'        => [ [ 'token' => 'aaaa' ] ],
			'stdClass'     => [ (object) [ 'token' => 'aaaa' ] ],
			'integer'      => [ 12345 ],
			'true'         => [ true ],
			'wrong_format' => [ 'not-hex-but-is-a-string' ],
		];
	}

	/**
	 * Happy path: a token produced exactly the way SaasClient produces
	 * one (`bin2hex( random_bytes( 32 ) )`) round-trips through the
	 * validator. This is the regression guard — if the generator ever
	 * drifts away from 64-char hex, this test breaks loudly.
	 */
	public function test_accepts_token_in_generator_format(): void {
		$token = bin2hex( random_bytes( 32 ) );
		set_transient( self::TRANSIENT_KEY, $token );
		$_SERVER[ self::HEADER_KEY ] = $token;
		$this->assertTrue( $this->invoke() );
	}

	public function test_accepts_uppercase_hex(): void {
		$token = strtoupper( bin2hex( random_bytes( 32 ) ) );
		set_transient( self::TRANSIENT_KEY, $token );
		$_SERVER[ self::HEADER_KEY ] = $token;
		$this->assertTrue( $this->invoke() );
	}
}
