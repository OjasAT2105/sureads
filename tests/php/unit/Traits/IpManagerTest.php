<?php
/**
 * Tests for SureCookie\Inc\Traits\IpManager
 *
 * The private helpers is_local_ip(), is_private_ip(), and is_local_url()
 * are exposed through a concrete test-double class (ConcreteIpManager) that
 * uses the trait and provides public proxy methods.
 *
 * @package SureCookie\Tests\Unit\Traits
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Traits\IpManager;

/**
 * Concrete class that uses IpManager and exposes its private methods publicly.
 */
class ConcreteIpManager {
	use IpManager;

	/**
	 * Public proxy for is_local_ip().
	 *
	 * @param string $ip IP address.
	 * @return bool
	 */
	public static function test_is_local_ip( string $ip ): bool {
		return self::is_local_ip( $ip );
	}

	/**
	 * Public proxy for is_private_ip().
	 *
	 * @param string $ip IP address.
	 * @return bool
	 */
	public static function test_is_private_ip( string $ip ): bool {
		return self::is_private_ip( $ip );
	}

	/**
	 * Public proxy for is_local_url().
	 *
	 * @param string $url URL to check.
	 * @return bool
	 */
	public static function test_is_local_url( string $url ): bool {
		return self::is_local_url( $url );
	}
}

/**
 * IpManagerTest
 */
class IpManagerTest extends TestCase {

	// -----------------------------------------------------------------------
	// is_local_ip()
	// -----------------------------------------------------------------------

	/**
	 * IPv4 loopback (127.0.0.1) is local.
	 */
	public function test_is_local_ip_ipv4_loopback(): void {
		$this->assertTrue( ConcreteIpManager::test_is_local_ip( '127.0.0.1' ) );
	}

	/**
	 * IPv6 loopback (::1) is local.
	 */
	public function test_is_local_ip_ipv6_loopback(): void {
		$this->assertTrue( ConcreteIpManager::test_is_local_ip( '::1' ) );
	}

	/**
	 * A public IP is not local.
	 */
	public function test_is_local_ip_public_ip_returns_false(): void {
		$this->assertFalse( ConcreteIpManager::test_is_local_ip( '8.8.8.8' ) );
	}

	/**
	 * A private-range IP (192.168.x.x) is not classified as local.
	 */
	public function test_is_local_ip_private_range_returns_false(): void {
		$this->assertFalse( ConcreteIpManager::test_is_local_ip( '192.168.1.1' ) );
	}

	/**
	 * Return value is always boolean.
	 */
	public function test_is_local_ip_returns_bool(): void {
		$this->assertIsBool( ConcreteIpManager::test_is_local_ip( '127.0.0.1' ) );
		$this->assertIsBool( ConcreteIpManager::test_is_local_ip( '8.8.8.8' ) );
	}

	// -----------------------------------------------------------------------
	// is_private_ip()
	// -----------------------------------------------------------------------

	/**
	 * 192.168.x.x range is private.
	 */
	public function test_is_private_ip_class_c(): void {
		$this->assertTrue( ConcreteIpManager::test_is_private_ip( '192.168.0.1' ) );
		$this->assertTrue( ConcreteIpManager::test_is_private_ip( '192.168.255.254' ) );
	}

	/**
	 * 10.x.x.x range is private.
	 */
	public function test_is_private_ip_class_a(): void {
		$this->assertTrue( ConcreteIpManager::test_is_private_ip( '10.0.0.1' ) );
		$this->assertTrue( ConcreteIpManager::test_is_private_ip( '10.255.255.254' ) );
	}

	/**
	 * 172.16.x.x – 172.31.x.x range is private (RFC 1918).
	 */
	public function test_is_private_ip_class_b_lower_boundary(): void {
		$this->assertTrue( ConcreteIpManager::test_is_private_ip( '172.16.0.1' ) );
	}

	/**
	 * 172.31.x.x is the upper boundary of the private 172.x range.
	 */
	public function test_is_private_ip_class_b_upper_boundary(): void {
		$this->assertTrue( ConcreteIpManager::test_is_private_ip( '172.31.255.254' ) );
	}

	/**
	 * 172.32.x.x is outside the private range.
	 */
	public function test_is_private_ip_172_32_is_not_private(): void {
		$this->assertFalse( ConcreteIpManager::test_is_private_ip( '172.32.0.1' ) );
	}

	/**
	 * 172.15.x.x is outside the private range.
	 */
	public function test_is_private_ip_172_15_is_not_private(): void {
		$this->assertFalse( ConcreteIpManager::test_is_private_ip( '172.15.0.1' ) );
	}

	/**
	 * A public IP is not private.
	 */
	public function test_is_private_ip_public_ip_returns_false(): void {
		$this->assertFalse( ConcreteIpManager::test_is_private_ip( '8.8.8.8' ) );
		$this->assertFalse( ConcreteIpManager::test_is_private_ip( '203.0.113.5' ) );
	}

	/**
	 * The loopback 127.0.0.1 is not classified as private (it is local).
	 */
	public function test_is_private_ip_loopback_returns_false(): void {
		$this->assertFalse( ConcreteIpManager::test_is_private_ip( '127.0.0.1' ) );
	}

	/**
	 * Return value is always boolean.
	 */
	public function test_is_private_ip_returns_bool(): void {
		$this->assertIsBool( ConcreteIpManager::test_is_private_ip( '192.168.1.1' ) );
		$this->assertIsBool( ConcreteIpManager::test_is_private_ip( '1.1.1.1' ) );
	}

	// -----------------------------------------------------------------------
	// is_local_url()
	// -----------------------------------------------------------------------

	/**
	 * http://localhost/ is a local URL.
	 */
	public function test_is_local_url_localhost(): void {
		$this->assertTrue( ConcreteIpManager::test_is_local_url( 'http://localhost/' ) );
	}

	/**
	 * http://127.0.0.1/ is a local URL.
	 */
	public function test_is_local_url_ipv4_loopback(): void {
		$this->assertTrue( ConcreteIpManager::test_is_local_url( 'http://127.0.0.1/' ) );
	}

	/**
	 * A .local TLD is a local URL (development convention).
	 */
	public function test_is_local_url_dot_local(): void {
		$this->assertTrue( ConcreteIpManager::test_is_local_url( 'http://mysite.local/' ) );
	}

	/**
	 * A .test TLD is a local URL.
	 */
	public function test_is_local_url_dot_test(): void {
		$this->assertTrue( ConcreteIpManager::test_is_local_url( 'http://myapp.test/' ) );
	}

	/**
	 * A 192.168.x.x host URL is local.
	 */
	public function test_is_local_url_private_range_192(): void {
		$this->assertTrue( ConcreteIpManager::test_is_local_url( 'http://192.168.1.50/' ) );
	}

	/**
	 * A 10.x.x.x host URL is local.
	 */
	public function test_is_local_url_private_range_10(): void {
		$this->assertTrue( ConcreteIpManager::test_is_local_url( 'http://10.0.0.5/' ) );
	}

	/**
	 * A public HTTPS URL is not local.
	 */
	public function test_is_local_url_public_https_is_not_local(): void {
		$this->assertFalse( ConcreteIpManager::test_is_local_url( 'https://example.com/' ) );
	}

	/**
	 * An empty string returns false (no host to match).
	 */
	public function test_is_local_url_empty_string_returns_false(): void {
		$this->assertFalse( ConcreteIpManager::test_is_local_url( '' ) );
	}

	/**
	 * Return value is always boolean.
	 */
	public function test_is_local_url_returns_bool(): void {
		$this->assertIsBool( ConcreteIpManager::test_is_local_url( 'https://example.com' ) );
		$this->assertIsBool( ConcreteIpManager::test_is_local_url( 'http://localhost' ) );
	}
}
