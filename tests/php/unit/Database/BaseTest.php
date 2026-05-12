<?php
/**
 * Tests for SureCookie\Inc\Database\Base
 *
 * Uses a concrete test-double (ConcreteBase) that:
 *   - extends the abstract Base class
 *   - implements the two abstract methods with a fixed schema
 *   - exposes protected methods as public for assertion
 *
 * Pure-logic methods (get_format_by_datatype, encode_by_datatype,
 * decode_by_datatype, cache_get/set/reset) require only the global
 * $wpdb stub, which is provided by tests/php/bootstrap.php.
 *
 * @package SureCookie\Tests\Unit\Database
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Database\Base;

/**
 * Concrete test double that implements the abstract Base class.
 */
class ConcreteBase extends Base {

	/** @var string */
	protected $table_suffix = 'test_table';

	/**
	 * {@inheritDoc}
	 *
	 * @return array<string, array<string, mixed>>
	 */
	public function get_schema(): array {
		return [
			'id'     => [ 'type' => 'number',  'default' => 0 ],
			'name'   => [ 'type' => 'string',  'default' => '' ],
			'data'   => [ 'type' => 'array',   'default' => [] ],
			'active' => [ 'type' => 'boolean', 'default' => false ],
		];
	}

	/**
	 * {@inheritDoc}
	 *
	 * @return array<string>
	 */
	public function get_columns_definition(): array {
		return [
			'id BIGINT(20) UNSIGNED AUTO_INCREMENT PRIMARY KEY',
			'name varchar(255) NOT NULL',
			'data longtext',
			'active tinyint(1) DEFAULT 0',
		];
	}

	// ---- Public proxies for protected methods ----

	/** @param string $type Data type. */
	public function pub_get_format_by_datatype( string $type ): string {
		return $this->get_format_by_datatype( $type );
	}

	/**
	 * @param mixed  $value Input value.
	 * @param string $type  Data type.
	 * @return mixed
	 */
	public function pub_encode_by_datatype( $value, string $type ) {
		return $this->encode_by_datatype( $value, $type );
	}

	/**
	 * @param array<string, mixed> $data Row data.
	 * @return array<string, mixed>
	 */
	public function pub_decode_by_datatype( array $data ): array {
		return $this->decode_by_datatype( $data );
	}

	/**
	 * @param string $key Cache key.
	 * @return mixed
	 */
	public function pub_cache_get( string $key ) {
		return $this->cache_get( $key );
	}

	/**
	 * @param string $key   Cache key.
	 * @param mixed  $value Value to cache.
	 * @return mixed
	 */
	public function pub_cache_set( string $key, $value ) {
		return $this->cache_set( $key, $value );
	}

	/** Reset the internal cache. */
	public function pub_cache_reset(): void {
		$this->cache_reset();
	}

	/** @return string Full table name. */
	public function pub_get_tablename(): string {
		return $this->get_tablename();
	}
}

/**
 * BaseTest
 */
class BaseTest extends TestCase {

	/** @var ConcreteBase */
	private ConcreteBase $db;

	/**
	 * Instantiate a fresh ConcreteBase for every test.
	 */
	protected function setUp(): void {
		$this->db = new ConcreteBase();
	}

	// -----------------------------------------------------------------------
	// get_format_by_datatype()
	// -----------------------------------------------------------------------

	/**
	 * 'string' type maps to '%s'.
	 */
	public function test_format_string_returns_percent_s(): void {
		$this->assertSame( '%s', $this->db->pub_get_format_by_datatype( 'string' ) );
	}

	/**
	 * 'array' type maps to '%s' (stored as JSON text).
	 */
	public function test_format_array_returns_percent_s(): void {
		$this->assertSame( '%s', $this->db->pub_get_format_by_datatype( 'array' ) );
	}

	/**
	 * 'number' type maps to '%d'.
	 */
	public function test_format_number_returns_percent_d(): void {
		$this->assertSame( '%d', $this->db->pub_get_format_by_datatype( 'number' ) );
	}

	/**
	 * 'boolean' type maps to '%d'.
	 */
	public function test_format_boolean_returns_percent_d(): void {
		$this->assertSame( '%d', $this->db->pub_get_format_by_datatype( 'boolean' ) );
	}

	/**
	 * Unknown type falls through to '%s'.
	 */
	public function test_format_unknown_defaults_to_percent_s(): void {
		$this->assertSame( '%s', $this->db->pub_get_format_by_datatype( 'unknown' ) );
	}

	// -----------------------------------------------------------------------
	// encode_by_datatype()
	// -----------------------------------------------------------------------

	/**
	 * 'string' type: value is cast to string.
	 */
	public function test_encode_string_casts_to_string(): void {
		$this->assertSame( '42', $this->db->pub_encode_by_datatype( 42, 'string' ) );
	}

	/**
	 * 'number' type: value is cast to int.
	 */
	public function test_encode_number_casts_to_int(): void {
		$this->assertSame( 7, $this->db->pub_encode_by_datatype( '7', 'number' ) );
	}

	/**
	 * 'boolean' type: value is cast to bool.
	 */
	public function test_encode_boolean_casts_to_bool(): void {
		$this->assertTrue( $this->db->pub_encode_by_datatype( 1, 'boolean' ) );
		$this->assertFalse( $this->db->pub_encode_by_datatype( 0, 'boolean' ) );
	}

	/**
	 * 'array' type: array is JSON-encoded.
	 */
	public function test_encode_array_json_encodes(): void {
		$encoded = $this->db->pub_encode_by_datatype( [ 'a', 'b' ], 'array' );
		$this->assertSame( '["a","b"]', $encoded );
	}

	/**
	 * 'array' type: non-array input is coerced to an empty-array JSON.
	 */
	public function test_encode_array_non_array_becomes_empty_json(): void {
		$encoded = $this->db->pub_encode_by_datatype( 'not-an-array', 'array' );
		$this->assertSame( '[]', $encoded );
	}

	/**
	 * Unknown type: value is returned unchanged.
	 */
	public function test_encode_unknown_returns_value_unchanged(): void {
		$obj = new stdClass();
		$this->assertSame( $obj, $this->db->pub_encode_by_datatype( $obj, 'unknown' ) );
	}

	// -----------------------------------------------------------------------
	// decode_by_datatype()
	// -----------------------------------------------------------------------

	/**
	 * 'array' columns are JSON-decoded to PHP arrays.
	 */
	public function test_decode_array_column_is_json_decoded(): void {
		$result = $this->db->pub_decode_by_datatype( [ 'data' => '["x","y"]' ] );
		$this->assertSame( [ 'x', 'y' ], $result['data'] );
	}

	/**
	 * Non-array columns are returned as-is.
	 */
	public function test_decode_non_array_column_unchanged(): void {
		$result = $this->db->pub_decode_by_datatype( [ 'id' => '1', 'name' => 'hello' ] );
		$this->assertSame( '1', $result['id'] );
		$this->assertSame( 'hello', $result['name'] );
	}

	/**
	 * Keys absent from schema are ignored.
	 */
	public function test_decode_ignores_keys_not_in_schema(): void {
		$result = $this->db->pub_decode_by_datatype( [ 'id' => '5', 'ghost_col' => 'val' ] );
		$this->assertArrayHasKey( 'id', $result );
		$this->assertArrayNotHasKey( 'ghost_col', $result );
	}

	// -----------------------------------------------------------------------
	// cache_get() / cache_set() / cache_reset()
	// -----------------------------------------------------------------------

	/**
	 * cache_get() returns null for an unknown key.
	 */
	public function test_cache_get_returns_null_for_unknown_key(): void {
		$this->assertNull( $this->db->pub_cache_get( 'missing' ) );
	}

	/**
	 * cache_set() stores a value that cache_get() can retrieve.
	 */
	public function test_cache_set_and_get_round_trip(): void {
		$this->db->pub_cache_set( 'my_query', [ 'row1', 'row2' ] );
		$this->assertSame( [ 'row1', 'row2' ], $this->db->pub_cache_get( 'my_query' ) );
	}

	/**
	 * cache_set() returns the stored value.
	 */
	public function test_cache_set_returns_the_stored_value(): void {
		$value  = [ 'a' => 1 ];
		$result = $this->db->pub_cache_set( 'q', $value );
		$this->assertSame( $value, $result );
	}

	/**
	 * cache_reset() clears all cached values.
	 */
	public function test_cache_reset_clears_all_entries(): void {
		$this->db->pub_cache_set( 'q1', 'value1' );
		$this->db->pub_cache_set( 'q2', 'value2' );
		$this->db->pub_cache_reset();
		$this->assertNull( $this->db->pub_cache_get( 'q1' ) );
		$this->assertNull( $this->db->pub_cache_get( 'q2' ) );
	}

	/**
	 * Different cache keys are stored independently.
	 */
	public function test_cache_different_keys_stored_independently(): void {
		$this->db->pub_cache_set( 'alpha', 'a' );
		$this->db->pub_cache_set( 'beta', 'b' );
		$this->assertSame( 'a', $this->db->pub_cache_get( 'alpha' ) );
		$this->assertSame( 'b', $this->db->pub_cache_get( 'beta' ) );
	}

	// -----------------------------------------------------------------------
	// get_tablename()
	// -----------------------------------------------------------------------

	/**
	 * Table name is the wpdb prefix + the table suffix.
	 */
	public function test_get_tablename_uses_prefix_and_suffix(): void {
		$name = $this->db->pub_get_tablename();
		$this->assertSame( 'wp_test_table', $name );
	}

	/**
	 * Table name is a non-empty string.
	 */
	public function test_get_tablename_returns_string(): void {
		$this->assertIsString( $this->db->pub_get_tablename() );
		$this->assertNotEmpty( $this->db->pub_get_tablename() );
	}

	// -----------------------------------------------------------------------
	// delete_older_than() — guard clauses
	// -----------------------------------------------------------------------

	/**
	 * delete_older_than() returns false when days <= 0.
	 */
	public function test_delete_older_than_zero_days_returns_false(): void {
		$this->assertFalse( $this->db->delete_older_than( 'id', 0 ) );
	}

	/**
	 * delete_older_than() returns false when days is negative.
	 */
	public function test_delete_older_than_negative_days_returns_false(): void {
		$this->assertFalse( $this->db->delete_older_than( 'id', -5 ) );
	}

	/**
	 * delete_older_than() returns false for a column not in the schema.
	 */
	public function test_delete_older_than_invalid_column_returns_false(): void {
		$this->assertFalse( $this->db->delete_older_than( 'nonexistent_column', 30 ) );
	}

	/**
	 * delete_older_than() with a valid column and positive days returns a non-false value.
	 */
	public function test_delete_older_than_valid_params_returns_int(): void {
		// wpdb stub returns 1 from query().
		$result = $this->db->delete_older_than( 'id', 30 );
		$this->assertIsInt( $result );
	}
}
