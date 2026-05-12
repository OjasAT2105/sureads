<?php
/**
 * Tests for SureCookie\Inc\Modules\ScriptBlocking\Utils
 *
 * Tests the two public static helpers.
 *
 * Note on is_blocking_enabled(): the result is cached in a method-level
 * static variable after the first call, so only one scenario per process
 * can be reliably tested. The test below exercises the default configuration
 * where both banner_enabled and blocking_enabled are true in Settings.
 *
 * @package SureCookie\Tests\Unit\Modules
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Modules\ScriptBlocking\Utils;

/**
 * ScriptBlockingUtilsTest
 */
class ScriptBlockingUtilsTest extends TestCase {

	// -----------------------------------------------------------------------
	// Utils::should_process_based_on_geo()
	// -----------------------------------------------------------------------

	/**
	 * Default filter pass-through returns true (no geo restriction active).
	 */
	public function test_should_process_based_on_geo_returns_true_by_default(): void {
		$this->assertTrue( Utils::should_process_based_on_geo() );
	}

	/**
	 * Return value is a boolean.
	 */
	public function test_should_process_based_on_geo_returns_bool(): void {
		$this->assertIsBool( Utils::should_process_based_on_geo() );
	}

	/**
	 * Multiple calls return consistent results (no side effects).
	 */
	public function test_should_process_based_on_geo_is_idempotent(): void {
		$first  = Utils::should_process_based_on_geo();
		$second = Utils::should_process_based_on_geo();
		$this->assertSame( $first, $second );
	}

	// -----------------------------------------------------------------------
	// Utils::is_blocking_enabled()
	// -----------------------------------------------------------------------

	/**
	 * With default settings (banner_enabled=true, blocking_enabled=true)
	 * the method returns true.
	 *
	 * This test runs first so the static cache is populated with the default
	 * (true) result. Subsequent calls in the same process will hit the cache.
	 */
	public function test_is_blocking_enabled_returns_true_with_defaults(): void {
		$result = Utils::is_blocking_enabled();
		$this->assertTrue( $result );
	}

	/**
	 * Return value is a boolean.
	 */
	public function test_is_blocking_enabled_returns_bool(): void {
		$this->assertIsBool( Utils::is_blocking_enabled() );
	}
}
