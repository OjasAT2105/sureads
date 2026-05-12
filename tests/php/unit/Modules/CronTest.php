<?php
/**
 * Tests for SureCookie\Inc\Modules\ConsentLogs\Cron
 *
 * Covers the pure static helper Cron::get_retention_days(), which converts
 * a retention-period string into the equivalent number of days (or null for
 * "never"). No WordPress or database dependencies are required.
 *
 * @package SureCookie\Tests\Unit\Modules
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Modules\ConsentLogs\Cron;

/**
 * CronTest
 */
class CronTest extends TestCase {

	// -----------------------------------------------------------------------
	// Cron::get_retention_days() — known retention periods
	// -----------------------------------------------------------------------

	/**
	 * '30_days' maps to 30 days.
	 */
	public function test_get_retention_days_thirty(): void {
		$this->assertSame( 30, Cron::get_retention_days( '30_days' ) );
	}

	/**
	 * '60_days' maps to 60 days.
	 */
	public function test_get_retention_days_sixty(): void {
		$this->assertSame( 60, Cron::get_retention_days( '60_days' ) );
	}

	/**
	 * '90_days' maps to 90 days.
	 */
	public function test_get_retention_days_ninety(): void {
		$this->assertSame( 90, Cron::get_retention_days( '90_days' ) );
	}

	/**
	 * '365_days' maps to 365 days.
	 */
	public function test_get_retention_days_three_sixty_five(): void {
		$this->assertSame( 365, Cron::get_retention_days( '365_days' ) );
	}

	// -----------------------------------------------------------------------
	// Cron::get_retention_days() — 'never' and unknowns return null
	// -----------------------------------------------------------------------

	/**
	 * 'never' returns null (infinite retention).
	 */
	public function test_get_retention_days_never_returns_null(): void {
		$this->assertNull( Cron::get_retention_days( 'never' ) );
	}

	/**
	 * An unrecognised string returns null.
	 */
	public function test_get_retention_days_unknown_returns_null(): void {
		$this->assertNull( Cron::get_retention_days( 'invalid' ) );
	}

	/**
	 * An empty string returns null.
	 */
	public function test_get_retention_days_empty_string_returns_null(): void {
		$this->assertNull( Cron::get_retention_days( '' ) );
	}

	/**
	 * A numeric-only string that looks like days but is not a key returns null.
	 */
	public function test_get_retention_days_numeric_string_returns_null(): void {
		$this->assertNull( Cron::get_retention_days( '30' ) );
	}

	// -----------------------------------------------------------------------
	// Return-type assertions
	// -----------------------------------------------------------------------

	/**
	 * Return value for a valid key is always an integer.
	 */
	public function test_get_retention_days_valid_key_returns_int(): void {
		$result = Cron::get_retention_days( '90_days' );
		$this->assertIsInt( $result );
	}

	/**
	 * All valid keys return positive integers.
	 */
	public function test_all_valid_keys_return_positive_integers(): void {
		foreach ( [ '30_days', '60_days', '90_days', '365_days' ] as $key ) {
			$days = Cron::get_retention_days( $key );
			$this->assertGreaterThan( 0, $days, "Expected positive int for key '{$key}'" );
		}
	}

	/**
	 * Retention days are in ascending order for the known period keys.
	 */
	public function test_retention_days_are_in_ascending_order(): void {
		$days_30  = Cron::get_retention_days( '30_days' );
		$days_60  = Cron::get_retention_days( '60_days' );
		$days_90  = Cron::get_retention_days( '90_days' );
		$days_365 = Cron::get_retention_days( '365_days' );

		$this->assertLessThan( $days_60, $days_30 );
		$this->assertLessThan( $days_90, $days_60 );
		$this->assertLessThan( $days_365, $days_90 );
	}
}
