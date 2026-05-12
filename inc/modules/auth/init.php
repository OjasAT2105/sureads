<?php
/**
 * Auth Module Init
 *
 * Handles the initialization and hooks for SureCookie Auth functionality.
 *
 * @package SureCookie\Inc\Modules\Auth
 * @since 0.0.2
 */

namespace SureCookie\Inc\Modules\Auth;

use SureCookie\Inc\Traits\GetInstance;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Init class
 *
 * Handles initialization and WordPress hooks for authentication.
 */
class Init {
	use GetInstance;

	/**
	 * Constructor
	 *
	 * @since 0.0.2
	 */
	private function __construct() {
		if ( ! defined( 'SURECOOKIE_BILLING_PORTAL' ) ) {
			define( 'SURECOOKIE_BILLING_PORTAL', 'https://my.surecookie.com/' );
		}

		Controller::get_instance();

		// Hook into the filter to add this module's API controller.
		add_filter( 'surecookie_api_controllers', [ $this, 'register_api_controller' ], 20 );

		// Add localization variables.
		add_filter( 'surecookie_localized_admin_data', [ $this, 'add_admin_localization_vars' ] );
		add_filter( 'surecookie_onboarding_localize_data', [ $this, 'add_onboarding_localization_vars' ] );

		// Add auth token to scanning request headers for free users.
		add_filter( 'surecookie_scanning_request_header', [ $this, 'add_auth_token_header' ] );
	}

	/**
	 * Add admin localization variables.
	 *
	 * @since 0.0.2
	 * @param array<string, mixed> $variables Localization variables.
	 * @return array<string, mixed> Localization variables.
	 */
	public function add_admin_localization_vars( $variables ) {
		$controller = Controller::get_instance();
		return array_merge(
			$variables,
			[
				'ai_authenticated' => $controller->get_auth_status(),
				'ai_auth_email'    => $controller->get_auth_email(),
			]
		);
	}

	/**
	 * Add onboarding localization variables.
	 *
	 * @since 0.0.2
	 * @param array<string, mixed> $variables Localization variables.
	 * @return array<string, mixed> Localization variables.
	 */
	public function add_onboarding_localization_vars( $variables ) {
		return array_merge(
			$variables,
			[
				'ai_authenticated' => Controller::get_instance()->get_auth_status(),
			]
		);
	}

	/**
	 * Add auth token header for free user authentication with the scanner.
	 *
	 * Sends the authenticated user's email as a base64-encoded X-Auth-Token header.
	 * This allows the SaaS scanner to verify the user via the billing portal.
	 *
	 * @since 0.0.2
	 * @param array<string, string> $headers Request headers.
	 * @return array<string, string> Updated headers.
	 */
	public function add_auth_token_header( $headers ) {
		$controller = Controller::get_instance();

		if ( ! $controller->get_auth_status() ) {
			return $headers;
		}

		$email = $controller->get_auth_email();
		if ( ! empty( $email ) ) {
			$headers['X-Auth-Token'] = base64_encode( $email ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode
		}

		return $headers;
	}

	/**
	 * Register API controller for this module.
	 *
	 * @since 0.0.2
	 * @param array<string> $controllers Existing controllers.
	 * @return array<string> Updated controllers.
	 */
	public function register_api_controller( $controllers ) {
		$controllers[] = '\SureCookie\Inc\Modules\Auth\Api';
		return $controllers;
	}
}
