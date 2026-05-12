<?php
/**
 * WordPress Abilities API Integration
 *
 * Registers the SureCookie ability category and all abilities
 * with the WordPress Abilities API (WP 6.9+).
 *
 * @link       https://developer.wordpress.org/apis/abilities-api/
 * @package    SureCookie
 * @subpackage SureCookie/Inc/Integrations/Wordpress
 * @since      0.0.1-alpha.1
 */

namespace SureCookie\Inc\Integrations\Wordpress;

use SureCookie\Inc\Traits\GetInstance;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Class Init
 *
 * Hooks into the WordPress Abilities API lifecycle to register
 * the SureCookie category and individual abilities.
 *
 * @since 0.0.1-alpha.1
 */
class Init {
	use GetInstance;

	/**
	 * The slug used for the SureCookie ability category.
	 *
	 * @since 0.0.1-alpha.1
	 */
	public const CATEGORY_SLUG = 'surecookie';

	/**
	 * Constructor.
	 *
	 * @since 0.0.1-alpha.1
	 */
	public function __construct() {
		add_action( 'wp_abilities_api_categories_init', [ $this, 'register_category' ] );
		add_action( 'wp_abilities_api_init', [ $this, 'register_abilities' ] );
	}

	/**
	 * Register the SureCookie ability category.
	 *
	 * @return void
	 * @since 0.0.1-alpha.1
	 */
	public function register_category(): void {
		wp_register_ability_category(
			self::CATEGORY_SLUG,
			[
				'label'       => __( 'SureCookie', 'surecookie' ),
				'description' => __( 'Cookie consent management abilities provided by SureCookie.', 'surecookie' ),
			]
		);
	}

	/**
	 * Instantiate and register each ability class.
	 *
	 * Iterates over the list from Actions::get_abilities(),
	 * creates an instance, and calls its register() method.
	 *
	 * @return void
	 * @since 0.0.1-alpha.1
	 */
	public function register_abilities(): void {
		$ability_classes = Actions::get_abilities();

		foreach ( $ability_classes as $class ) {
			if ( class_exists( $class ) && is_subclass_of( $class, Base::class ) ) {
				$ability = new $class();
				$ability->register();
			}
		}
	}
}
