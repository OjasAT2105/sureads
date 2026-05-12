<?php
/**
 * Tests for Blocker::intercept_template() null/empty handling.
 *
 * Regression guard: WordPress can pass `null` through the `template_include`
 * filter (e.g., when other plugins short-circuit template resolution). The
 * original strict `string` type-hint produced a fatal TypeError. The signature
 * now accepts `?string` and these tests pin the early-return contract so it
 * cannot regress if someone later tightens the type back to `string`.
 *
 * @package SureCookie\Tests\Unit\Modules
 * @since   x.x.x
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Modules\ScriptBlocking\Blocker;

// Stub WP gating helpers used by Blocker::should_process(). Returning false
// here lets `should_process()` continue past the blocking-enabled check and
// exercise the null/empty guard we actually want to test.
if ( ! function_exists( 'is_admin' ) ) {
	function is_admin(): bool {
		return false;
	}
}
if ( ! function_exists( 'wp_doing_ajax' ) ) {
	function wp_doing_ajax(): bool {
		return false;
	}
}
if ( ! function_exists( 'is_feed' ) ) {
	function is_feed(): bool {
		return false;
	}
}

/**
 * BlockerInterceptTemplateTest
 */
class BlockerInterceptTemplateTest extends TestCase {

	/**
	 * Build a Blocker instance without running the constructor so we don't
	 * trigger Known_Scripts API fetches or hook registration.
	 */
	private function build_blocker(): Blocker {
		$reflection = new ReflectionClass( Blocker::class );
		return $reflection->newInstanceWithoutConstructor();
	}

	/**
	 * Regression: WordPress passes null through `template_include` when no
	 * template is resolved. The method must not TypeError and must return a
	 * string so the `: string` return contract holds.
	 */
	public function test_returns_empty_string_when_template_is_null(): void {
		$result = $this->build_blocker()->intercept_template( null );
		$this->assertSame( '', $result );
	}

	/**
	 * An empty-string template path is also a valid early-exit case — must
	 * round-trip as an empty string, not throw, and not call file_exists().
	 */
	public function test_returns_empty_string_when_template_is_empty_string(): void {
		$result = $this->build_blocker()->intercept_template( '' );
		$this->assertSame( '', $result );
	}

	/**
	 * Non-existent template path: should be returned as-is (not coerced to ''),
	 * because the caller may rely on the original value flowing through
	 * `template_include` to other filters.
	 */
	public function test_returns_template_as_is_when_file_does_not_exist(): void {
		$missing = '/tmp/surecookie-tests-' . bin2hex( random_bytes( 8 ) ) . '.php';
		$this->assertFileDoesNotExist( $missing );

		$result = $this->build_blocker()->intercept_template( $missing );
		$this->assertSame( $missing, $result );
	}
}
