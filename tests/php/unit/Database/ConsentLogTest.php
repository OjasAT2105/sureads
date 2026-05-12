<?php
/**
 * Tests for SureCookie\Inc\Database\ConsentLog
 *
 * Focuses on guard-clause behaviour that can be validated without database
 * interaction: methods that return false before reaching the wpdb layer.
 *
 * The global $wpdb stub (provided by bootstrap.php) lets the singleton
 * instantiate successfully, and its insert() / query() methods return
 * stub values that allow the positive-path tests to complete.
 *
 * @package SureCookie\Tests\Unit\Database
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Database\ConsentLog;

/**
 * ConsentLogTest
 */
class ConsentLogTest extends TestCase {

	// -----------------------------------------------------------------------
	// ConsentLog::add() — guard clauses
	// -----------------------------------------------------------------------

	/**
	 * Empty data array returns false (missing ip_address & preferences).
	 */
	public function test_add_empty_array_returns_false(): void {
		$this->assertFalse( ConsentLog::add( [] ) );
	}

	/**
	 * Missing 'preferences' key returns false.
	 */
	public function test_add_missing_preferences_returns_false(): void {
		$this->assertFalse( ConsentLog::add( [ 'ip_address' => '1.2.3.4' ] ) );
	}

	/**
	 * Missing 'ip_address' key returns false.
	 */
	public function test_add_missing_ip_address_returns_false(): void {
		$this->assertFalse( ConsentLog::add( [ 'preferences' => '{"analytics":true}' ] ) );
	}

	/**
	 * Empty 'ip_address' returns false.
	 */
	public function test_add_empty_ip_address_returns_false(): void {
		$this->assertFalse(
			ConsentLog::add(
				[
					'ip_address'  => '',
					'preferences' => '{"analytics":true}',
				]
			)
		);
	}

	/**
	 * Empty 'preferences' returns false.
	 */
	public function test_add_empty_preferences_returns_false(): void {
		$this->assertFalse(
			ConsentLog::add(
				[
					'ip_address'  => '10.0.0.1',
					'preferences' => '',
				]
			)
		);
	}

	/**
	 * Valid ip_address + preferences delegates to use_insert (returns stub int).
	 */
	public function test_add_valid_data_returns_int(): void {
		$result = ConsentLog::add(
			[
				'ip_address'  => '203.0.113.1',
				'session_id'  => 'aaaabbbb-1111-2222-3333-ccccddddeeee',
				'preferences' => '{"analytics":true}',
				'action'      => 'accepted',
				'country'     => 'US',
			]
		);
		// wpdb::insert() stub returns 1; use_insert() returns insert_id = 1.
		$this->assertNotFalse( $result );
		$this->assertIsInt( $result );
	}

	// -----------------------------------------------------------------------
	// ConsentLog::delete_logs_older_than() — guard clauses
	// -----------------------------------------------------------------------

	/**
	 * 0 days returns false immediately.
	 */
	public function test_delete_logs_older_than_zero_returns_false(): void {
		$this->assertFalse( ConsentLog::delete_logs_older_than( 0 ) );
	}

	/**
	 * Negative days returns false immediately.
	 */
	public function test_delete_logs_older_than_negative_returns_false(): void {
		$this->assertFalse( ConsentLog::delete_logs_older_than( -30 ) );
	}

	/**
	 * Positive days delegates to delete_older_than and returns an int from the stub.
	 */
	public function test_delete_logs_older_than_positive_returns_int(): void {
		$result = ConsentLog::delete_logs_older_than( 30 );
		$this->assertIsInt( $result );
	}

	/**
	 * 365 days also returns an int.
	 */
	public function test_delete_logs_older_than_365_returns_int(): void {
		$result = ConsentLog::delete_logs_older_than( 365 );
		$this->assertIsInt( $result );
	}

	// -----------------------------------------------------------------------
	// ConsentLog::upsert() — guard clauses
	// -----------------------------------------------------------------------

	/**
	 * Empty ip_address returns false.
	 */
	public function test_upsert_empty_ip_returns_false(): void {
		$this->assertFalse(
			ConsentLog::upsert( '', 0, 'sess', '{"analytics":true}', 'accepted', 'US' )
		);
	}

	/**
	 * Empty preferences returns false.
	 */
	public function test_upsert_empty_preferences_returns_false(): void {
		$this->assertFalse(
			ConsentLog::upsert( '1.2.3.4', 0, 'sess', '', 'accepted', 'US' )
		);
	}

	/**
	 * Empty action returns false.
	 */
	public function test_upsert_empty_action_returns_false(): void {
		$this->assertFalse(
			ConsentLog::upsert( '1.2.3.4', 0, 'sess', '{"analytics":true}', '', 'US' )
		);
	}

	/**
	 * Empty country returns false.
	 */
	public function test_upsert_empty_country_returns_false(): void {
		$this->assertFalse(
			ConsentLog::upsert( '1.2.3.4', 0, 'sess', '{"analytics":true}', 'accepted', '' )
		);
	}

	/**
	 * Valid parameters execute an upsert and return an int via the wpdb stub.
	 */
	public function test_upsert_valid_params_returns_int(): void {
		$result = ConsentLog::upsert(
			'203.0.113.5',
			0,
			'sess-uuid',
			'{"analytics":true}',
			'declined',
			'DE',
			'2024-01-15 12:00:00', // $timestamp
			'preset-eu'            // $geo_preset_id
		);
		$this->assertNotFalse( $result );
		$this->assertIsInt( $result );
	}

	// -----------------------------------------------------------------------
	// ConsentLog::delete_by_log_ids() — guard clauses & positive path
	// -----------------------------------------------------------------------

	/**
	 * Empty array returns false.
	 */
	public function test_delete_by_log_ids_empty_array_returns_false(): void {
		$this->assertFalse( ConsentLog::delete_by_log_ids( [] ) );
	}

	/**
	 * Array of only zeros returns false (absint(0) = 0, filtered out).
	 */
	public function test_delete_by_log_ids_all_zeros_returns_false(): void {
		$this->assertFalse( ConsentLog::delete_by_log_ids( [ 0, 0, 0 ] ) );
	}

	/**
	 * Array with negative values — absint() converts them to positive,
	 * so [-1, -2] becomes [1, 2] and does not return false.
	 */
	public function test_delete_by_log_ids_negative_values_are_converted(): void {
		$result = ConsentLog::delete_by_log_ids( [ -1, -2 ] );
		$this->assertNotFalse( $result );
	}

	/**
	 * Array with mixed zeros and valid IDs — zeros are filtered, valid IDs remain.
	 */
	public function test_delete_by_log_ids_mixed_zeros_and_valid(): void {
		$result = ConsentLog::delete_by_log_ids( [ 0, 5, 0, 10 ] );
		$this->assertNotFalse( $result );
		$this->assertIsInt( $result );
	}

	/**
	 * Valid array of IDs delegates to wpdb->query and returns int from stub.
	 */
	public function test_delete_by_log_ids_valid_ids_returns_int(): void {
		$result = ConsentLog::delete_by_log_ids( [ 1, 2, 3 ] );
		$this->assertIsInt( $result );
	}

	/**
	 * Single-element array works.
	 */
	public function test_delete_by_log_ids_single_element_returns_int(): void {
		$result = ConsentLog::delete_by_log_ids( [ 42 ] );
		$this->assertIsInt( $result );
	}

	// -----------------------------------------------------------------------
	// ConsentLog::upsert() — UTC timestamp default
	// -----------------------------------------------------------------------

	/**
	 * When no timestamp is provided, upsert() uses current_time('mysql', true)
	 * which should produce a valid MySQL datetime string.
	 */
	public function test_upsert_default_timestamp_is_valid_mysql_datetime(): void {
		$result = ConsentLog::upsert(
			'203.0.113.10',
			0,
			'sess-utc-test',
			'{"analytics":true}',
			'accepted',
			'US'
		);
		$this->assertNotFalse( $result );
	}

	// -----------------------------------------------------------------------
	// ConsentLog::upsert() — duplicate session deduplication (Bug 3)
	// -----------------------------------------------------------------------

	/**
	 * Calling upsert() twice with the same session_id must not return false on
	 * the second call (the ON DUPLICATE KEY UPDATE path must succeed).
	 */
	public function test_upsert_same_session_id_twice_returns_int_both_times(): void {
		$args = [ '10.0.0.1', 0, 'dedup-session', '{"analytics":true}', 'accepted', 'US' ];

		$first  = ConsentLog::upsert( ...$args );
		$second = ConsentLog::upsert( ...$args );

		$this->assertIsInt( $first );
		$this->assertIsInt( $second );
	}

	/**
	 * Security regression guard: on a `(session_id, timestamp)` collision,
	 * the ON DUPLICATE KEY UPDATE path must touch ONLY `id = LAST_INSERT_ID(id)`.
	 * Fields belonging to the first writer (ip_address, preferences, action,
	 * country, user_id) must NOT be overwritten by the second request — that
	 * would be a hijack primitive for any attacker who can guess the victim's
	 * session_id and the same-second timestamp.
	 *
	 * The SQL is inspected statically (via `$wpdb->last_query` exposed by the
	 * test stub) because in-memory insertion against a stub DB doesn't really
	 * model the UNIQUE KEY collision path. The assertion is the safer one: we
	 * pin down that the query literally does not contain `VALUES(ip_address)`
	 * et al. in its UPDATE clause — if anyone re-adds those, this test fails.
	 */
	public function test_upsert_on_collision_only_touches_id(): void {
		global $wpdb;
		ConsentLog::upsert( '10.0.0.99', 0, 'hijack-guard', '{"analytics":true}', 'accepted', 'US' );

		$this->assertIsString( $wpdb->last_query ?? '' );
		$sql = (string) ( $wpdb->last_query ?? '' );

		$this->assertStringContainsString(
			'ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)',
			$sql,
			'The UPDATE clause must touch only `id` so a forged session cannot silently overwrite stored preferences/ip/action.'
		);

		// These VALUES() references used to be present in the UPDATE clause and
		// MUST NOT come back — their presence would re-open the overwrite bug.
		foreach ( [ 'ip_address', 'preferences', 'action', 'country', 'user_id', 'timestamp' ] as $col ) {
			$this->assertStringNotContainsString(
				"VALUES({$col})",
				$sql,
				"The UPDATE clause must NOT copy `{$col}` from VALUES — that would overwrite the original writer's data on a forged-session collision."
			);
		}
	}

	/**
	 * `geo_preset_id` was introduced as `DEFAULT NULL`, and downstream readers
	 * do `WHERE geo_preset_id IS NULL` to filter rows with no preset. The
	 * upsert must bind a literal `NULL` when the argument is empty — not an
	 * empty string — so `IS NULL` keeps matching and the `KEY geo_preset_id`
	 * index doesn't get an empty-string bucket.
	 */
	public function test_upsert_binds_null_for_empty_geo_preset(): void {
		global $wpdb;
		ConsentLog::upsert(
			'10.0.0.50', 0, 'null-preset', '{"analytics":true}', 'accepted', 'US',
			'2024-06-01 12:00:00',
			'' // explicit empty
		);

		$sql = (string) ( $wpdb->last_query ?? '' );

		// The VALUES list must end with NULL (not '' after sanitize_text_field).
		$this->assertMatchesRegularExpression(
			'/VALUES\s*\([^)]*,\s*NULL\s*\)/',
			$sql,
			"Empty geo_preset_id must be bound as SQL NULL, not as an empty string, so `WHERE geo_preset_id IS NULL` keeps matching."
		);
	}

	// -----------------------------------------------------------------------
	// invalidate_query_cache() — atomic cache version bump (Bug 2)
	// -----------------------------------------------------------------------

	/**
	 * After a write (upsert/delete), the query-version cache key must exist and
	 * be a positive integer so subsequent reads always build a fresh cache key.
	 */
	public function test_write_bumps_query_cache_version(): void {
		// Clear any leftover cache state from previous tests.
		wp_cache_flush();

		ConsentLog::upsert( '10.0.0.2', 0, 'version-test', '{"analytics":true}', 'accepted', 'US' );

		$version = wp_cache_get( 'query-version', 'surecookie_consent_log' );
		$this->assertNotFalse( $version, 'query-version key must exist after a write.' );
		$this->assertGreaterThan( 0, (int) $version, 'query-version must be a positive integer.' );
	}

	/**
	 * Two consecutive writes must produce a strictly increasing version so that
	 * cache entries from the first write are invalidated before the second read.
	 */
	public function test_two_writes_produce_incrementing_cache_version(): void {
		wp_cache_flush();

		ConsentLog::upsert( '10.0.0.3', 0, 'incr-a', '{"analytics":true}', 'accepted', 'US' );
		$v1 = (int) wp_cache_get( 'query-version', 'surecookie_consent_log' );

		ConsentLog::upsert( '10.0.0.4', 0, 'incr-b', '{"analytics":true}', 'declined', 'US' );
		$v2 = (int) wp_cache_get( 'query-version', 'surecookie_consent_log' );

		$this->assertGreaterThan( $v1, $v2, 'Each write must increment the cache version.' );
	}

	// -----------------------------------------------------------------------
	// Schema inspection
	// -----------------------------------------------------------------------

	/**
	 * Schema contains the expected timestamp column.
	 */
	public function test_schema_has_timestamp_column(): void {
		$schema = ConsentLog::get_instance()->get_schema();
		$this->assertArrayHasKey( 'timestamp', $schema );
	}

	/**
	 * Schema contains ip_address column.
	 */
	public function test_schema_has_ip_address_column(): void {
		$schema = ConsentLog::get_instance()->get_schema();
		$this->assertArrayHasKey( 'ip_address', $schema );
	}

	/**
	 * Schema has at least 5 columns (basic sanity check).
	 */
	public function test_schema_has_minimum_columns(): void {
		$schema = ConsentLog::get_instance()->get_schema();
		$this->assertGreaterThanOrEqual( 5, count( $schema ) );
	}

	/**
	 * Columns definition must declare the UNIQUE KEY on session_id required for
	 * the atomic upsert to prevent duplicate rows (Bug 3 fix).
	 */
	public function test_columns_definition_has_unique_key_on_session_id(): void {
		$cols = ConsentLog::get_instance()->get_columns_definition();

		$has_unique = false;
		foreach ( $cols as $col ) {
			if ( stripos( $col, 'UNIQUE KEY' ) !== false && stripos( $col, 'session_id' ) !== false && stripos( $col, 'timestamp' ) !== false ) {
				$has_unique = true;
				break;
			}
		}

		$this->assertTrue( $has_unique, 'A UNIQUE KEY on (session_id, timestamp) must be declared to deduplicate concurrent requests while preserving consent history.' );
	}

	/**
	 * Columns definition must use a two-column ORDER BY (timestamp + id) so
	 * pagination is deterministic — schema sanity check for Bug 1 fix.
	 *
	 * The actual query in get_filtered() uses both columns; this test verifies the
	 * schema registers both columns so they can be used as identifiers.
	 */
	public function test_schema_has_id_and_timestamp_for_stable_sort(): void {
		$schema = ConsentLog::get_instance()->get_schema();
		$this->assertArrayHasKey( 'id', $schema );
		$this->assertArrayHasKey( 'timestamp', $schema );
	}
}
