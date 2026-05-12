<?php
/**
 * Tests for SureCookie\Inc\Functions\SendJson
 *
 * Validates the array-merging logic in SendJson::response(), success(), and error().
 * The global function wp_send_json() is stubbed in bootstrap.php to capture the
 * final payload in $GLOBALS['__wp_send_json_last'] instead of terminating.
 *
 * @package SureCookie\Tests\Unit\Functions
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Functions\SendJson;

/**
 * SendJsonTest
 */
class SendJsonTest extends TestCase {

	/**
	 * Reset the capture global before each test.
	 */
	protected function setUp(): void {
		$GLOBALS['__wp_send_json_last'] = null;
	}

	// -----------------------------------------------------------------------
	// SendJson::response() — base behaviour
	// -----------------------------------------------------------------------

	/**
	 * Response with no extra data sends only the base array.
	 */
	public function test_response_with_no_data_sends_base_array(): void {
		SendJson::response( [ 'success' => true ] );
		$this->assertSame( [ 'success' => true ], $GLOBALS['__wp_send_json_last'] );
	}

	/**
	 * Extra data array is merged into the response.
	 */
	public function test_response_merges_extra_data(): void {
		SendJson::response( [ 'success' => true ], [ 'message' => 'hello', 'count' => 5 ] );
		$payload = $GLOBALS['__wp_send_json_last'];
		$this->assertIsArray( $payload );
		$this->assertTrue( $payload['success'] );
		$this->assertSame( 'hello', $payload['message'] );
		$this->assertSame( 5, $payload['count'] );
	}

	/**
	 * Empty data array does not add extra keys.
	 */
	public function test_response_with_empty_data_keeps_base_only(): void {
		SendJson::response( [ 'success' => false ], [] );
		$this->assertSame( [ 'success' => false ], $GLOBALS['__wp_send_json_last'] );
	}

	/**
	 * Extra data keys override base-array keys when duplicated.
	 */
	public function test_response_extra_data_overrides_base_key(): void {
		SendJson::response( [ 'success' => true, 'code' => 'old' ], [ 'code' => 'new' ] );
		$this->assertSame( 'new', $GLOBALS['__wp_send_json_last']['code'] );
	}

	/**
	 * Non-array data argument is ignored.
	 */
	public function test_response_ignores_non_array_data(): void {
		// @phpstan-ignore-next-line — intentional wrong-type test
		SendJson::response( [ 'success' => true ], 'not-an-array' );
		$this->assertSame( [ 'success' => true ], $GLOBALS['__wp_send_json_last'] );
	}

	// -----------------------------------------------------------------------
	// SendJson::success()
	// -----------------------------------------------------------------------

	/**
	 * success() always includes 'success' => true.
	 */
	public function test_success_sets_success_true(): void {
		SendJson::success();
		$this->assertTrue( $GLOBALS['__wp_send_json_last']['success'] );
	}

	/**
	 * success() merges additional payload.
	 */
	public function test_success_merges_payload(): void {
		SendJson::success( [ 'data' => [ 1, 2, 3 ] ] );
		$payload = $GLOBALS['__wp_send_json_last'];
		$this->assertTrue( $payload['success'] );
		$this->assertSame( [ 1, 2, 3 ], $payload['data'] );
	}

	/**
	 * success() with empty array sends only success flag.
	 */
	public function test_success_with_empty_data(): void {
		SendJson::success( [] );
		$this->assertSame( [ 'success' => true ], $GLOBALS['__wp_send_json_last'] );
	}

	// -----------------------------------------------------------------------
	// SendJson::error()
	// -----------------------------------------------------------------------

	/**
	 * error() always includes 'success' => false.
	 */
	public function test_error_sets_success_false(): void {
		SendJson::error();
		$this->assertFalse( $GLOBALS['__wp_send_json_last']['success'] );
	}

	/**
	 * error() merges additional payload.
	 */
	public function test_error_merges_payload(): void {
		SendJson::error( [ 'message' => 'Something went wrong' ] );
		$payload = $GLOBALS['__wp_send_json_last'];
		$this->assertFalse( $payload['success'] );
		$this->assertSame( 'Something went wrong', $payload['message'] );
	}

	/**
	 * success() and error() produce mutually exclusive success flags.
	 */
	public function test_success_and_error_produce_opposite_flags(): void {
		SendJson::success();
		$success_payload = $GLOBALS['__wp_send_json_last'];

		SendJson::error();
		$error_payload = $GLOBALS['__wp_send_json_last'];

		$this->assertTrue( $success_payload['success'] );
		$this->assertFalse( $error_payload['success'] );
	}
}
