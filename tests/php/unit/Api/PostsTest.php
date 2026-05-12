<?php
/**
 * Tests for SureCookie\Inc\API\Posts
 *
 * Covers the private business logic that determines which post types can be
 * selected as a Cookie Policy page. Route registration and the full WP_Query
 * path are out of scope — they require a real WP REST environment and are
 * best validated by the manual / integration smoke tests in the PR.
 *
 * @package SureCookie\Tests\Unit\Api
 * @since   x.x.x
 */

use PHPUnit\Framework\TestCase;

// ---------------------------------------------------------------------------
// Minimal WordPress REST stub — only what Base / Posts need at load time.
// The bootstrap does not stub these because the rest of the test suite does
// not exercise REST classes.
// ---------------------------------------------------------------------------
if ( ! class_exists( 'WP_REST_Controller' ) ) {
	/**
	 * Stub: WP_REST_Controller — no-op shell so Base can extend it.
	 */
	abstract class WP_REST_Controller { // phpcs:ignore
	}
}

if ( ! class_exists( 'WP_REST_Server' ) ) {
	/**
	 * Stub: WP_REST_Server — constants referenced by route registration.
	 */
	class WP_REST_Server { // phpcs:ignore
		public const READABLE = 'GET';
	}
}

/**
 * PostsTest
 */
class PostsTest extends TestCase {

	/**
	 * Reset filter overrides between tests so each case is isolated.
	 */
	protected function setUp(): void {
		parent::setUp();
		$GLOBALS['__wp_filter_overrides'] = [];
	}

	/**
	 * Invoke the private `get_allowed_post_types()` via Reflection.
	 *
	 * @return array<int,string>
	 */
	private function invoke_get_allowed_post_types(): array {
		$instance = new \SureCookie\Inc\API\Posts();
		$method   = new ReflectionMethod( \SureCookie\Inc\API\Posts::class, 'get_allowed_post_types' );
		$method->setAccessible( true );
		/** @var array<int,string> $result */
		$result = $method->invoke( $instance );
		return $result;
	}

	// -----------------------------------------------------------------------
	// get_allowed_post_types() behavior
	// -----------------------------------------------------------------------

	/**
	 * Default, without any filter, returns the `page` post type only.
	 *
	 * This is the strict MVP posture — CPTs must be explicitly opted in via
	 * the `surecookie_searchable_post_types` filter.
	 */
	public function test_default_is_page_only_without_filter(): void {
		$result = $this->invoke_get_allowed_post_types();
		$this->assertSame( [ 'page' ], $result );
	}

	/**
	 * A custom post type (e.g. `policy-pages` from issue #450) can be opted in
	 * via the filter. This is the primary developer-facing extensibility path.
	 */
	public function test_filter_can_opt_in_custom_post_type(): void {
		$GLOBALS['__wp_filter_overrides']['surecookie_searchable_post_types'] = [
			'page'         => 'page',
			'policy-pages' => 'policy-pages',
		];

		$result = $this->invoke_get_allowed_post_types();
		sort( $result );

		$this->assertSame( [ 'page', 'policy-pages' ], $result );
	}

	/**
	 * The filter is the source of truth — a developer who returns a set that
	 * omits `page` gets exactly what they asked for, no defensive floor.
	 */
	public function test_filter_has_full_authority_to_remove_page(): void {
		$GLOBALS['__wp_filter_overrides']['surecookie_searchable_post_types'] = [
			'policy-pages' => 'policy-pages',
		];

		$result = $this->invoke_get_allowed_post_types();

		$this->assertSame( [ 'policy-pages' ], $result );
		$this->assertNotContains( 'page', $result );
	}

	/**
	 * The filter can return an empty array. The `search_posts()` endpoint
	 * has a separate guard that short-circuits empty post-type lists to
	 * `{data:[]}`, so this is a valid (if unusual) terminal state.
	 */
	public function test_filter_can_return_empty(): void {
		$GLOBALS['__wp_filter_overrides']['surecookie_searchable_post_types'] = [];

		$result = $this->invoke_get_allowed_post_types();

		$this->assertSame( [], $result );
	}

	/**
	 * The legacy filter name from an earlier PR revision must NOT be honored —
	 * guards against a future accidental revert that would leak an old public API.
	 */
	public function test_legacy_filter_name_is_not_used(): void {
		$GLOBALS['__wp_filter_overrides']['surecookie_policy_post_types'] = [
			'page'  => 'page',
			'ghost' => 'ghost',
		];

		$result = $this->invoke_get_allowed_post_types();

		$this->assertNotContains( 'ghost', $result );
		$this->assertSame( [ 'page' ], $result );
	}

	/**
	 * Non-array filter return is coerced to array — defensive behavior so
	 * a misbehaving filter can't fatal the endpoint.
	 */
	public function test_non_array_filter_value_is_coerced(): void {
		$GLOBALS['__wp_filter_overrides']['surecookie_searchable_post_types'] = 'not-an-array';

		$result = $this->invoke_get_allowed_post_types();

		$this->assertIsArray( $result );
	}
}
