<?php
/**
 * Tests for the `surecookie_accept_all_effective_enabled` filter contract.
 *
 * The consent-log REST endpoint rejects an `accepted` action when Accept All
 * is disabled. Pro hooks this filter to apply stricter-wins per-region logic.
 *
 * @package SureCookie\Tests\Unit\Api
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Functions\Settings;

/**
 * AcceptAllFilterTest
 */
class AcceptAllFilterTest extends TestCase {

	/**
	 * Reset filter overrides and options between tests.
	 */
	protected function setUp(): void {
		parent::setUp();
		$GLOBALS['__wp_filter_overrides'] = [];
		$GLOBALS['__wp_options']          = [];
	}

	// -----------------------------------------------------------------------
	// Settings plumbing — accept_all_enabled is a bool with default `true`.
	// -----------------------------------------------------------------------

	/**
	 * Default schema value is true (accept_all enabled out of the box).
	 */
	public function test_accept_all_default_is_true(): void {
		$this->assertTrue(
			(bool) Settings::get( 'accept_all_enabled' ),
			'accept_all_enabled default should be true.'
		);
	}

	/**
	 * When the admin saves `false`, Settings::get returns boolean false.
	 */
	public function test_accept_all_false_round_trip_is_boolean(): void {
		Settings::update( 'accept_all_enabled', false );
		$value = Settings::get( 'accept_all_enabled' );

		$this->assertIsBool( $value, 'Stored accept_all_enabled must be bool.' );
		$this->assertFalse( $value );
	}

	/**
	 * Truthy strings still normalize to a real bool.
	 */
	public function test_accept_all_string_one_normalizes_to_true(): void {
		Settings::update( 'accept_all_enabled', '1' );
		$this->assertTrue( Settings::get( 'accept_all_enabled' ) );
	}

	// -----------------------------------------------------------------------
	// Filter contract — Pro hooks this to narrow (never broaden).
	// -----------------------------------------------------------------------

	/**
	 * Default filter pass-through returns the incoming value unchanged.
	 */
	public function test_filter_default_passes_through_value(): void {
		$this->assertTrue(
			apply_filters( 'surecookie_accept_all_effective_enabled', true, null )
		);
		$this->assertFalse(
			apply_filters( 'surecookie_accept_all_effective_enabled', false, null )
		);
	}

	/**
	 * A subscriber can force the value to false — the narrow-only contract
	 * Pro's geo resolver relies on.
	 */
	public function test_filter_can_narrow_to_false(): void {
		$GLOBALS['__wp_filter_overrides']['surecookie_accept_all_effective_enabled'] = false;

		$this->assertFalse(
			apply_filters( 'surecookie_accept_all_effective_enabled', true, null ),
			'Region override should be able to narrow global-true to false.'
		);
	}

	/**
	 * Filter override applies regardless of incoming value.
	 */
	public function test_filter_override_wins_over_default(): void {
		$GLOBALS['__wp_filter_overrides']['surecookie_accept_all_effective_enabled'] = false;
		Settings::update( 'accept_all_enabled', true );

		$incoming = (bool) Settings::get( 'accept_all_enabled' );
		$effective = (bool) apply_filters(
			'surecookie_accept_all_effective_enabled',
			$incoming,
			null
		);

		$this->assertTrue( $incoming, 'Global setting is on.' );
		$this->assertFalse( $effective, 'But an override has narrowed the effective state.' );
	}
}
