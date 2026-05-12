<?php
/**
 * Tests for SureCookie\Inc\Modules\ReConsent\Shortcode
 *
 * Validates the render() method that produces the re-consent anchor element.
 * The class uses a private constructor (singleton) accessed via get_instance().
 * WordPress function stubs are provided by tests/php/bootstrap.php.
 *
 * @package SureCookie\Tests\Unit\Modules
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Modules\ReConsent\Shortcode;

/**
 * ShortcodeTest
 */
class ShortcodeTest extends TestCase {

	/**
	 * Singleton under test.
	 *
	 * @var Shortcode
	 */
	private Shortcode $shortcode;

	/**
	 * Obtain the singleton instance before each test.
	 */
	protected function setUp(): void {
		$this->shortcode = Shortcode::get_instance();
	}

	// -----------------------------------------------------------------------
	// Output structure
	// -----------------------------------------------------------------------

	/**
	 * render() returns an HTML anchor element.
	 */
	public function test_render_returns_anchor_tag(): void {
		$html = $this->shortcode->render( [] );
		$this->assertStringStartsWith( '<a ', $html );
		$this->assertStringEndsWith( '</a>', $html );
	}

	/**
	 * The anchor always carries the surecookie-reconsent-btn class.
	 */
	public function test_render_has_base_class(): void {
		$html = $this->shortcode->render( [] );
		$this->assertStringContainsString( 'surecookie-reconsent-btn', $html );
	}

	/**
	 * The anchor always has role="button".
	 */
	public function test_render_has_role_button(): void {
		$html = $this->shortcode->render( [] );
		$this->assertStringContainsString( 'role="button"', $html );
	}

	/**
	 * The anchor always carries data-surecookie-reconsent="true".
	 */
	public function test_render_has_data_attribute(): void {
		$html = $this->shortcode->render( [] );
		$this->assertStringContainsString( 'data-surecookie-reconsent="true"', $html );
	}

	// -----------------------------------------------------------------------
	// Label / custom text
	// -----------------------------------------------------------------------

	/**
	 * Custom 'label' attribute is rendered as the link text.
	 */
	public function test_render_uses_custom_label(): void {
		$html = $this->shortcode->render( [ 'label' => 'My Preferences' ] );
		$this->assertStringContainsString( 'My Preferences', $html );
	}

	/**
	 * When label is empty the default from Settings is used (Cookie Preferences).
	 */
	public function test_render_uses_default_label_when_empty(): void {
		$html = $this->shortcode->render( [ 'label' => '' ] );
		// Settings default is 'Cookie Preferences' (from Options + __ stub).
		$this->assertStringContainsString( 'Cookie Preferences', $html );
	}

	/**
	 * No label attribute at all falls back to the Settings default.
	 */
	public function test_render_uses_default_label_when_absent(): void {
		$html = $this->shortcode->render( [] );
		$this->assertStringContainsString( 'Cookie Preferences', $html );
	}

	// -----------------------------------------------------------------------
	// Extra CSS class
	// -----------------------------------------------------------------------

	/**
	 * Extra classes from the 'class' attribute are appended.
	 */
	public function test_render_appends_extra_classes(): void {
		$html = $this->shortcode->render( [ 'class' => 'foo bar' ] );
		$this->assertStringContainsString( 'foo', $html );
		$this->assertStringContainsString( 'bar', $html );
	}

	/**
	 * Base class is still present when extra classes are given.
	 */
	public function test_render_keeps_base_class_with_extra_class(): void {
		$html = $this->shortcode->render( [ 'class' => 'custom' ] );
		$this->assertStringContainsString( 'surecookie-reconsent-btn', $html );
		$this->assertStringContainsString( 'custom', $html );
	}

	/**
	 * No extra class attribute leaves no trailing space in class value.
	 */
	public function test_render_no_extra_class_no_trailing_space(): void {
		$html = $this->shortcode->render( [] );
		// Class attribute should equal exactly "surecookie-reconsent-btn" with no trailing space.
		$this->assertStringContainsString( 'class="surecookie-reconsent-btn"', $html );
	}

	// -----------------------------------------------------------------------
	// Output type
	// -----------------------------------------------------------------------

	/**
	 * render() always returns a string.
	 */
	public function test_render_returns_string(): void {
		$this->assertIsString( $this->shortcode->render( [] ) );
		$this->assertIsString( $this->shortcode->render( [ 'label' => 'test', 'class' => 'x' ] ) );
	}
}
