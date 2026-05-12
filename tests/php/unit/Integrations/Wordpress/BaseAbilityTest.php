<?php
/**
 * Tests for SureCookie\Inc\Integrations\Wordpress\Base
 *
 * Validates the abstract ability base class using a concrete test-double.
 *
 * @package SureCookie\Tests\Unit\Integrations\Wordpress
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Integrations\Wordpress\Base;
use SureCookie\Inc\Integrations\Wordpress\Init;

/**
 * Concrete test-double for the abstract Base class.
 */
class ConcreteAbility extends Base {

	/**
	 * {@inheritDoc}
	 */
	protected function get_name(): string {
		return 'surecookie/test-ability';
	}

	/**
	 * {@inheritDoc}
	 */
	protected function get_label(): string {
		return 'Test Ability';
	}

	/**
	 * {@inheritDoc}
	 */
	protected function get_description(): string {
		return 'A test ability.';
	}

	/**
	 * {@inheritDoc}
	 */
	protected function get_input_schema(): array {
		return [ 'type' => 'object' ];
	}

	/**
	 * {@inheritDoc}
	 */
	protected function get_output_schema(): array {
		return [ 'type' => 'object' ];
	}

	/**
	 * {@inheritDoc}
	 *
	 * @param mixed $input The validated input data.
	 */
	public function execute( $input = null ) {
		return [ 'executed' => true ];
	}

	/**
	 * {@inheritDoc}
	 */
	protected function get_annotations(): array {
		return [
			'priority'        => 1.0,
			'readOnlyHint'    => true,
			'destructiveHint' => false,
			'idempotentHint'  => true,
			'openWorldHint'   => false,
			'instructions'    => 'Safe to call at any time. This is a test ability.',
		];
	}

	// Public proxy methods to expose protected members for testing.

	/**
	 * Proxy: get_category.
	 *
	 * @return string
	 */
	public function proxy_get_category(): string {
		return $this->get_category();
	}

	/**
	 * Proxy: show_in_rest.
	 *
	 * @return bool
	 */
	public function proxy_show_in_rest(): bool {
		return $this->show_in_rest();
	}

	/**
	 * Proxy: get_annotations.
	 *
	 * @return array<string, mixed>
	 */
	public function proxy_get_annotations(): array {
		return $this->get_annotations();
	}
}

/**
 * BaseAbilityTest
 */
class BaseAbilityTest extends TestCase {

	/**
	 * Test-double instance.
	 *
	 * @var ConcreteAbility
	 */
	private $ability;

	/**
	 * Set up test fixtures.
	 *
	 * @return void
	 */
	protected function setUp(): void {
		parent::setUp();
		$this->ability = new ConcreteAbility();
		$GLOBALS['__wp_register_ability_calls'] = [];
	}

	// -----------------------------------------------------------------------
	// get_category()
	// -----------------------------------------------------------------------

	/**
	 * Default category returns the SureCookie slug.
	 */
	public function test_get_category_returns_surecookie_slug(): void {
		$this->assertSame( Init::CATEGORY_SLUG, $this->ability->proxy_get_category() );
	}

	// -----------------------------------------------------------------------
	// check_permission()
	// -----------------------------------------------------------------------

	/**
	 * Permission check returns a boolean.
	 */
	public function test_check_permission_returns_bool(): void {
		$this->assertIsBool( $this->ability->check_permission() );
	}

	/**
	 * Permission check delegates to current_user_can (stub returns true).
	 */
	public function test_check_permission_delegates_to_current_user_can(): void {
		$this->assertTrue( $this->ability->check_permission() );
	}

	// -----------------------------------------------------------------------
	// show_in_rest()
	// -----------------------------------------------------------------------

	/**
	 * Default show_in_rest returns true.
	 */
	public function test_show_in_rest_defaults_to_true(): void {
		$this->assertTrue( $this->ability->proxy_show_in_rest() );
	}

	// -----------------------------------------------------------------------
	// register()
	// -----------------------------------------------------------------------

	/**
	 * Register calls wp_register_ability.
	 */
	public function test_register_calls_wp_register_ability(): void {
		$this->ability->register();
		$this->assertNotEmpty( $GLOBALS['__wp_register_ability_calls'] );
	}

	/**
	 * Registered name matches the ability name.
	 */
	public function test_register_passes_correct_name(): void {
		$this->ability->register();
		$call = $GLOBALS['__wp_register_ability_calls'][0];
		$this->assertSame( 'surecookie/test-ability', $call['name'] );
	}

	/**
	 * Registered args include label and description.
	 */
	public function test_register_passes_label_and_description(): void {
		$this->ability->register();
		$args = $GLOBALS['__wp_register_ability_calls'][0]['args'];
		$this->assertSame( 'Test Ability', $args['label'] );
		$this->assertSame( 'A test ability.', $args['description'] );
	}

	/**
	 * Registered args include permission_callback.
	 */
	public function test_register_includes_permission_callback(): void {
		$this->ability->register();
		$args = $GLOBALS['__wp_register_ability_calls'][0]['args'];
		$this->assertArrayHasKey( 'permission_callback', $args );
		$this->assertIsCallable( $args['permission_callback'] );
	}

	/**
	 * Registered args include execute_callback.
	 */
	public function test_register_includes_execute_callback(): void {
		$this->ability->register();
		$args = $GLOBALS['__wp_register_ability_calls'][0]['args'];
		$this->assertArrayHasKey( 'execute_callback', $args );
		$this->assertIsCallable( $args['execute_callback'] );
	}

	/**
	 * Registered args include show_in_rest in meta.
	 */
	public function test_register_includes_show_in_rest_meta(): void {
		$this->ability->register();
		$args = $GLOBALS['__wp_register_ability_calls'][0]['args'];
		$this->assertArrayHasKey( 'meta', $args );
		$this->assertTrue( $args['meta']['show_in_rest'] );
	}

	// -----------------------------------------------------------------------
	// get_annotations()
	// -----------------------------------------------------------------------

	/**
	 * Annotations return all required keys.
	 */
	public function test_get_annotations_returns_all_required_keys(): void {
		$annotations = $this->ability->proxy_get_annotations();
		$this->assertArrayHasKey( 'priority', $annotations );
		$this->assertArrayHasKey( 'readOnlyHint', $annotations );
		$this->assertArrayHasKey( 'destructiveHint', $annotations );
		$this->assertArrayHasKey( 'idempotentHint', $annotations );
		$this->assertArrayHasKey( 'openWorldHint', $annotations );
		$this->assertArrayHasKey( 'instructions', $annotations );
	}

	/**
	 * Annotations are included in the registered meta.
	 */
	public function test_register_includes_annotations_in_meta(): void {
		$this->ability->register();
		$args = $GLOBALS['__wp_register_ability_calls'][0]['args'];
		$this->assertArrayHasKey( 'annotations', $args['meta'] );
		$this->assertTrue( $args['meta']['annotations']['readOnlyHint'] );
		$this->assertFalse( $args['meta']['annotations']['destructiveHint'] );
	}

	/**
	 * MCP meta includes type tool.
	 */
	public function test_register_includes_mcp_type_tool(): void {
		$this->ability->register();
		$args = $GLOBALS['__wp_register_ability_calls'][0]['args'];
		$this->assertSame( 'tool', $args['meta']['mcp']['type'] );
	}
}
