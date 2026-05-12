<?php
/**
 * ConsentLogs class
 *
 * Handles installed products related REST API endpoints for the SureCookie plugin.
 *
 * @package SureCookie\Inc\API
 */

namespace SureCookie\Inc\API;

use SureCookie\Inc\Database\ConsentLog as DBConsentLog;
use SureCookie\Inc\Functions\Sanitize;
use SureCookie\Inc\Functions\SendJson;
use SureCookie\Inc\Functions\Settings;
use SureCookie\Inc\Functions\Validate;
use SureCookie\Inc\Traits\GetInstance;
use SureCookie\Inc\Traits\IpManager;
use SureCookie\Inc\Utils\LocalizeData;
use WP_Error;
use WP_REST_Server;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Class ConsentLogs
 *
 * Handles this related REST API endpoints.
 */
class ConsentLogs extends Base {
	use GetInstance, IpManager;

	/**
	 * Route Get Logs
	 */
	protected const GET_LOGS = '/consent-logs/get-logs';

	/**
	 * Route Create a Log
	 */
	protected const CREATE_LOG = '/consent-logs/create-log';

	/**
	 * Route generate a pdf
	 */
	protected const GENERATE_PDF = '/consent-logs/generate-pdf';

	/**
	 * Route get unique countries
	 */
	protected const UNIQUE_COUNTRIES = '/consent-logs/unique-countries';

	/**
	 * Delete a log
	 */
	protected const DELETE_LOG = '/consent-logs/delete-log';

	/**
	 * Delete all log
	 */
	protected const DELETE_ALL_LOG = '/consent-logs/delete-all-logs';

	/**
	 * Register API routes.
	 *
	 * @since 0.0.1
	 * @return void
	 */
	public function register_routes(): void {
		register_rest_route(
			$this->get_api_namespace(),
			self::GET_LOGS,
			[
				'methods'             => WP_REST_Server::READABLE, // GET method.
				'callback'            => [ $this, 'get_consent_logs' ],
				'permission_callback' => [ $this, 'validate_permission' ],
				'args'                => [
					'page'       => [
						'required'          => false,
						'type'              => 'integer',
						'sanitize_callback' => 'absint',
					],
					'limit'      => [
						'required'          => false,
						'type'              => 'integer',
						'sanitize_callback' => 'absint',
					],
					'search'     => [
						'required'          => false,
						'type'              => 'string',
						'description'       => __( 'Search by IP address or Session ID', 'surecookie' ),
						'sanitize_callback' => 'sanitize_text_field',
					],
					'log_action' => [
						'required'          => false,
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_text_field',
					],
					'country'    => [
						'required'          => false,
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_text_field',
					],
				],
			]
		);

		register_rest_route(
			$this->get_api_namespace(),
			self::CREATE_LOG,
			[
				'methods'             => WP_REST_Server::CREATABLE, // POST method.
				'callback'            => [ $this, 'update_consent_log' ],
				'permission_callback' => [ $this, 'validate_origin' ],
				'args'                => [
					'preferences'       => [
						'required' => true,
						'type'     => 'string',
					],
					'action_type'       => [
						'required' => true,
						'type'     => 'string',
					],
					'session_id'        => [
						'required'          => true,
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_text_field',
					],
					'consent_log_token' => [
						'required'          => false,
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_text_field',
					],
				],
			]
		);

		register_rest_route(
			$this->get_api_namespace(),
			self::GENERATE_PDF,
			[
				'methods'             => WP_REST_Server::READABLE, // Admin -- GET method.
				'callback'            => [ $this, 'get_pdf_prerequisites' ],
				'permission_callback' => [ $this, 'validate_permission' ],
				'args'                => [
					'log_id' => [
						'required'          => true,
						'type'              => 'integer',
						'sanitize_callback' => 'absint',
					],
				],
			]
		);

		register_rest_route(
			$this->get_api_namespace(),
			self::UNIQUE_COUNTRIES,
			[
				'methods'             => WP_REST_Server::READABLE, // Admin -- GET method.
				'callback'            => [ $this, 'get_unique_countries' ],
				'permission_callback' => [ $this, 'validate_permission' ],
			]
		);

		register_rest_route(
			$this->get_api_namespace(),
			self::DELETE_LOG,
			[
				'methods'             => WP_REST_Server::DELETABLE, // Admin -- DELETE method.
				'callback'            => [ $this, 'delete_consent_log' ],
				'permission_callback' => [ $this, 'validate_permission' ],
				'args'                => [
					'log_id' => [
						'required' => true,
						'oneOf'    => [
							[
								'type' => 'integer',
							],
							[
								'type'     => 'array',
								'items'    => [
									'type' => 'integer',
								],
								'maxItems' => 500,
							],
						],
					],
				],
			]
		);

		register_rest_route(
			$this->get_api_namespace(),
			self::DELETE_ALL_LOG,
			[
				'methods'             => WP_REST_Server::DELETABLE, // Admin -- GET method.
				'callback'            => [ $this, 'delete_all_consent_logs' ],
				'permission_callback' => [ $this, 'validate_permission' ],
			]
		);
	}

	/**
	 * Validate request origin for public consent logging endpoint.
	 *
	 * Requires a valid consent_log_token on every request, and additionally
	 * enforces same-origin when Referer or Origin is present. The token gate
	 * defends against spoofed-header forgery; the host check defends against
	 * any token leaked via cached HTML being replayed cross-origin.
	 *
	 * @param \WP_REST_Request<array<string, mixed>> $request Request object.
	 * @since 0.0.0-alpha.1
	 * @return bool|WP_Error True when valid, error on invalid origin.
	 */
	public function validate_origin( $request ) {
		$token = sanitize_text_field( (string) $request->get_param( 'consent_log_token' ) );
		if ( ! LocalizeData::is_valid_consent_log_token( $token ) ) {
			return new WP_Error(
				'surecookie_invalid_token',
				__( 'Request origin could not be verified.', 'surecookie' ),
				[ 'status' => 403 ]
			);
		}

		$invalid_origin_error = static function () {
			return new WP_Error(
				'surecookie_invalid_origin',
				__( 'Request origin is not allowed.', 'surecookie' ),
				[ 'status' => 403 ]
			);
		};

		$referer = $request->get_header( 'referer' );
		$origin  = $request->get_header( 'origin' );

		$request_url = '';
		if ( ! empty( $referer ) && is_string( $referer ) ) {
			$request_url = $referer;
		} elseif ( ! empty( $origin ) && is_string( $origin ) ) {
			$request_url = $origin;
		}

		// No headers — token already validated above is sufficient.
		if ( $request_url === '' ) {
			return true;
		}

		$site_url  = get_site_url();
		$site_host = wp_parse_url( $site_url, PHP_URL_HOST );
		$site_port = wp_parse_url( $site_url, PHP_URL_PORT );
		$site_ssl  = wp_parse_url( $site_url, PHP_URL_SCHEME );

		$request_host = wp_parse_url( $request_url, PHP_URL_HOST );
		$request_port = wp_parse_url( $request_url, PHP_URL_PORT );
		$request_ssl  = wp_parse_url( $request_url, PHP_URL_SCHEME );

		// Reject malformed URLs or cross-origin hosts.
		if ( empty( $site_host ) || empty( $request_host ) ) {
			return $invalid_origin_error();
		}

		if ( strtolower( $site_host ) !== strtolower( $request_host ) ) {
			return $invalid_origin_error();
		}

		// If request has explicit scheme, enforce same scheme.
		if ( ! empty( $site_ssl ) && ! empty( $request_ssl ) && strtolower( $site_ssl ) !== strtolower( $request_ssl ) ) {
			return $invalid_origin_error();
		}

		// If either side has explicit port, enforce same port.
		if ( ( ! empty( $site_port ) || ! empty( $request_port ) ) && (int) $site_port !== (int) $request_port ) {
			return $invalid_origin_error();
		}

		// Same origin.
		return true;
	}

	/**
	 * Get admin settings
	 *
	 * @param \WP_REST_Request<array<string, mixed>> $request Request object.
	 * @since 0.0.1
	 * @return void
	 */
	public function get_consent_logs( $request ): void {
		$limit   = max( 1, (int) ( $request->get_param( 'limit' ) ?? 10 ) );
		$page    = max( 1, (int) ( $request->get_param( 'page' ) ?? 1 ) );
		$search  = $request->get_param( 'search' ) ?? '';
		$action  = $request->get_param( 'log_action' ) ?? '';
		$country = $request->get_param( 'country' ) ?? '';

		// IP addresses are anonymized before storage (last octet zeroed for IPv4).
		// If the search term is a valid IP, anonymize it so it matches the stored value.
		if ( ! empty( $search ) && filter_var( $search, FILTER_VALIDATE_IP ) ) {
			$search = self::anonymize_ip( $search );
		}

		$offset = ( $page - 1 ) * $limit;

		$logs   = DBConsentLog::get_filtered( $search, $action, $country, $limit, $offset );
		$counts = DBConsentLog::count_all_actions( $search, $country, $action );

		SendJson::success(
			[
				'message' => __( 'Consent logs retrieved successfully.', 'surecookie' ),
				'data'    => [
					'logs'  => array_map(
						static function ( $log ) {
							$log['country'] = $log['country'] ?? '';
							return $log;
						},
						$logs
					),
					'count' => [
						'total'          => $counts['total'],
						'total_accepted' => $counts['accepted'],
						'total_declined' => $counts['declined'],
						'total_partial'  => $counts['partially_accepted'],
					],
				],
			]
		);
	}

	/**
	 * Update admin settings
	 *
	 * @param \WP_REST_Request<array<string, mixed>> $request Request object.
	 * @since 0.0.1
	 * @return void
	 */
	public function update_consent_log( $request ): void {
		$consent_logging_enabled = Settings::get( 'consent_logging_enabled' );
		if ( ! $consent_logging_enabled ) {
			SendJson::error(
				[
					'message' => __( 'Consent processed successfully (logging disabled)', 'surecookie' ),
				]
			);
			return;
		}

		// Security: Validate request origin to prevent cross-site consent submission.
		$origin_check = $this->validate_origin( $request );
		if ( is_wp_error( $origin_check ) ) {
			SendJson::error(
				[
					'message' => $origin_check->get_error_message(),
					'code'    => 'invalid_origin',
				],
				403
			);
			return;
		}

		$raw_ip = self::get_client_ip();

		// Get preferences and action type.
		$preferences = $request->get_param( 'preferences' );
		$preferences = ! empty( $preferences ) ? sanitize_textarea_field( wp_unslash( $preferences ) ) : '';
		$action_type = $request->get_param( 'action_type' );
		$action_type = ! empty( $action_type ) ? sanitize_text_field( wp_unslash( $action_type ) ) : 'partially_accepted';

		$session_id = $request->get_param( 'session_id' );
		$session_id = ! empty( $session_id ) ? sanitize_text_field( wp_unslash( $session_id ) ) : '';

		if ( Validate::empty_string( $preferences ) ) {
			SendJson::error(
				[
					'message' => __( 'Preferences should not be empty.', 'surecookie' ),
				]
			);
			return;
		}

		if ( empty( $session_id ) ) {
			SendJson::error(
				[
					'message' => __( 'Session ID is required.', 'surecookie' ),
				]
			);
			return;
		}

		// Get current user ID (if logged in).
		$user_id = get_current_user_id();

		// Validate action type against ENUM values.
		$allowed_actions = [ 'accepted', 'declined', 'partially_accepted' ];
		if ( ! in_array( $action_type, $allowed_actions, true ) ) {
			// Default to partially_accepted for invalid values.
			$action_type = 'partially_accepted';
		}

		// Reject an 'accepted' log when Accept All is disabled for this site or region.
		// The filter lets Pro apply per-region stricter-wins (global AND region); the
		// default value is the global setting alone.
		if ( $action_type === 'accepted' ) {
			$accept_all_allowed = (bool) Settings::get( 'accept_all_enabled' );
			/**
			 * Filter whether the Accept All action is permitted for the current request.
			 *
			 * Pro (Geographic Targeting) narrows this per region. Free plugin defaults
			 * to the global toggle. Never broaden the value — only narrow.
			 *
			 * @param bool             $accept_all_allowed Effective Accept All state.
			 * @param \WP_REST_Request $request            The inbound REST request.
			 */
			$accept_all_allowed = (bool) apply_filters(
				'surecookie_accept_all_effective_enabled',
				$accept_all_allowed,
				$request
			);

			if ( ! $accept_all_allowed ) {
				SendJson::error(
					[
						'message' => __( 'Accept All is not enabled for this site.', 'surecookie' ),
						'code'    => 'surecookie_accept_all_disabled',
					],
					422
				);
				return;
			}
		}

		// Get country name from raw IP for geolocation accuracy, then anonymize before storage.
		$country    = self::get_country_name_from_ip( $raw_ip );
		$ip_address = self::anonymize_ip( $raw_ip );

		$result = DBConsentLog::upsert( $ip_address, $user_id, $session_id, $preferences, $action_type, $country );

		if ( $result ) {
			// Gather consent log counts for analytics.
			$existing_count = Settings::get( 'total_logs' );
			$new_count      = $existing_count + 1;
			Settings::update( 'total_logs', $new_count );
			SendJson::success(
				[
					'message'    => __( 'Consent saved successfully.', 'surecookie' ),
					'session_id' => $session_id,
					'action'     => $action_type,
				]
			);
			return;
		}

		SendJson::error(
			[
				'message' => __( 'Failed to save consent.', 'surecookie' ),
			]
		);
	}

	/**
	 * Get PDF prerequisites - returns all logs for the session of the given log ID.
	 *
	 * @param \WP_REST_Request<array<string, mixed>> $request Request object.
	 * @since 0.0.1
	 * @return void
	 */
	public function get_pdf_prerequisites( $request ): void {
		$log_id = absint( $request->get_param( 'log_id' ) );

		if ( ! $log_id ) {
			SendJson::error(
				[
					'message' => __( 'Invalid log ID', 'surecookie' ),
				]
			);
			return;
		}

		// Fetch the requested log to get its session_id.
		$log = DBConsentLog::get_by_log_id( $log_id );

		if ( ! $log ) {
			SendJson::error(
				[
					'message' => __( 'Log not found.', 'surecookie' ),
				]
			);
			return;
		}

		$session_id = Sanitize::text( $log['session_id'] ?? '' );

		// Fetch all logs for this session.
		$session_logs = ! empty( $session_id ) ? DBConsentLog::get_by_session_id( $session_id ) : [ $log ];

		$sanitized_logs = array_map(
			static function ( $entry ) {
				return [
					'id'            => Sanitize::integer( $entry['id'] ?? '' ),
					'ip_address'    => Sanitize::text( $entry['ip_address'] ?? '' ),
					'timestamp'     => Sanitize::text( $entry['timestamp'] ?? '' ),
					'country'       => Sanitize::text( $entry['country'] ?? '' ),
					'action'        => Sanitize::text( $entry['action'] ?? '' ),
					'preferences'   => json_decode( $entry['preferences'] ?? '', true ),
					'session_id'    => Sanitize::text( $entry['session_id'] ?? '' ),
					'geo_preset_id' => Sanitize::text( $entry['geo_preset_id'] ?? '' ),
				];
			},
			$session_logs
		);

		SendJson::success(
			[
				'message'    => __( 'Log details retrieved successfully.', 'surecookie' ),
				'session_id' => $session_id,
				'logs'       => $sanitized_logs,
			]
		);
	}

	/**
	 * Get unique countries
	 *
	 * @param \WP_REST_Request<array<string, mixed>> $request Request object.
	 * @since 0.0.1
	 * @return void
	 */
	public function get_unique_countries( $request ): void {
		global $wpdb;
		$table_name = $wpdb->prefix . SURECOOKIE_CONSENT_LOG_DB;

		$countries = $wpdb->get_col( $wpdb->prepare( 'SELECT DISTINCT country FROM `' . $table_name . '` WHERE country IS NOT NULL AND country != %s', '' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.NotPrepared -- Custom table query, caching not needed for admin-only filter list.

		// Remove duplicates again after mapping (if any codes mapped to same name) and re-index.
		$countries = array_values( array_unique( $countries ) );

		SendJson::success(
			[
				'message'   => __( 'Log details retrieved successfully.', 'surecookie' ),
				'countries' => $countries,
			]
		);
	}

	/**
	 * Delete a log or multiple logs
	 *
	 * @param \WP_REST_Request<array<string, mixed>> $request Request object.
	 * @since 0.0.1
	 * @return void
	 */
	public function delete_consent_log( $request ): void {
		$log_id = $request->get_param( 'log_id' );

		// Handle both single ID and array of IDs.
		if ( is_array( $log_id ) ) {
			// Bulk delete.
			if ( empty( $log_id ) ) {
				SendJson::error(
					[
						'message' => __( 'Invalid log IDs', 'surecookie' ),
					]
				);
				return;
			}

			$result = DBConsentLog::delete_by_log_ids( $log_id );

			if ( $result === false ) {
				SendJson::error(
					[
						'message' => __( 'Failed to delete logs.', 'surecookie' ),
					]
				);
				return;
			}

			SendJson::success(
				[
					'message' => sprintf(
						/* translators: %d: number of logs deleted */
						__( '%d log(s) deleted successfully.', 'surecookie' ),
						$result
					),
					'deleted' => $result,
				]
			);
			return;
		}

		// Single delete.
		$log_id = absint( $log_id );
		if ( ! $log_id ) {
			SendJson::error(
				[
					'message' => __( 'Invalid log ID', 'surecookie' ),
				]
			);
			return;
		}

		$result = DBConsentLog::delete_by_log_id( $log_id );

		if ( $result ) {
			SendJson::success(
				[
					'message' => __( 'Log deleted successfully.', 'surecookie' ),
					'deleted' => $result,
				]
			);
			return;
		}

		SendJson::error(
			[
				'message' => __( 'Failed to delete log.', 'surecookie' ),
			]
		);
	}

	/**
	 * Delete all logs
	 *
	 * @param \WP_REST_Request<array<string, mixed>> $request Request object.
	 * @since 0.0.1
	 * @return void
	 */
	public function delete_all_consent_logs( $request ): void {
		$result = DBConsentLog::get_instance()->use_delete_all();

		if ( $result ) {
			SendJson::success(
				[
					'message' => __( 'All logs deleted successfully.', 'surecookie' ),
					'deleted' => $result,
				]
			);
			return;
		}

		SendJson::error(
			[
				'message' => __( 'Failed to delete logs.', 'surecookie' ),
			]
		);
	}
}
