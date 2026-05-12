<?php
/**
 * Auth API class
 *
 * Handles authentication related REST API endpoints.
 *
 * @package SureCookie\Inc\Modules\Auth
 * @since 0.0.2
 */

namespace SureCookie\Inc\Modules\Auth;

use SureCookie\Inc\API\Base;
use SureCookie\Inc\Functions\SendJson;
use SureCookie\Inc\Traits\GetInstance;
use WP_Error;
use WP_REST_Request;
use WP_REST_Server;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Class Api
 *
 * Handles authentication related REST API endpoints.
 */
class Api extends Base {
	use GetInstance;

	/**
	 * Register API routes.
	 *
	 * @since 0.0.2
	 * @return void
	 */
	public function register_routes(): void {
		register_rest_route(
			$this->get_api_namespace(),
			'/auth',
			[
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => [ $this, 'verify_auth' ],
				'permission_callback' => [ $this, 'validate_permission' ],
				'args'                => [
					'accessKey' => [
						'required'          => true,
						'type'              => 'string',
						'sanitize_callback' => static function ( $value ) {
							// Preserve '+' characters required for valid base64 data.
							// sanitize_text_field() converts them to spaces.
							return wp_strip_all_tags( $value );
						},
					],
				],
			]
		);

		register_rest_route(
			$this->get_api_namespace(),
			'/auth',
			[
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => [ $this, 'get_auth_url' ],
				'permission_callback' => [ $this, 'validate_permission' ],
			]
		);
	}

	/**
	 * Verify Auth
	 *
	 * @since 0.0.2
	 * @param WP_REST_Request<array<string, mixed>> $request Request object.
	 * @return void
	 */
	public function verify_auth( $request ): void {
		$access_key = $request->get_param( 'accessKey' ) ?? '';

		if ( empty( $access_key ) ) {
			SendJson::error( [ 'message' => __( 'No access key provided.', 'surecookie' ) ] );
		}

		$controller = Controller::get_instance();
		$saved      = $controller->save_auth( $access_key );

		if ( is_wp_error( $saved ) ) {
			SendJson::error( [ 'message' => $saved->get_error_message() ] );
		}

		SendJson::success( [ 'message' => __( 'Authentication data saved.', 'surecookie' ) ] );
	}

	/**
	 * Get Auth URL.
	 *
	 * @since 0.0.2
	 * @param WP_REST_Request<array<string, mixed>> $request Request object.
	 * @return void
	 */
	public function get_auth_url( $request ): void {
		$auth_status = Controller::get_instance()->get_auth_status();

		if ( $auth_status ) {
			SendJson::success(
				[
					'is_authenticated' => true,
					'email'            => Controller::get_instance()->get_auth_email(),
					'message'          => __( 'Authentication is already completed.', 'surecookie' ),
				]
			);
		}

		$auth = Controller::get_instance()->get_auth_url();

		if ( is_wp_error( $auth ) ) {
			SendJson::error( [ 'message' => $auth->get_error_message() ] );
		} else {
			SendJson::success( [ 'auth_url' => $auth ] );
		}
	}
}
