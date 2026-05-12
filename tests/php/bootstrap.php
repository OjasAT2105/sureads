<?php
/**
 * PHPUnit Test Bootstrap
 *
 * Sets up the testing environment for SureCookie unit tests. This file:
 *  - Loads WordPress constant stubs
 *  - Loads WordPress function stubs / overrides
 *  - Defines all SURECOOKIE_* plugin constants
 *  - Provides additional WordPress stub functions missing from wordpress-override.php
 *  - Registers an SPL autoloader that mirrors the plugin's own class-loading logic
 *
 * @package SureCookie
 * @since   0.0.1
 */

// ---------------------------------------------------------------------------
// 1. WordPress constant stubs (ABSPATH, WPINC, WP_DEBUG, …)
// ---------------------------------------------------------------------------
require_once __DIR__ . '/stubs/surecookie-constants.php';

// ---------------------------------------------------------------------------
// 2. WordPress function overrides (get_option, update_option, sanitize_text_field, …)
// ---------------------------------------------------------------------------
require_once __DIR__ . '/stubs/wordpress-override.php';

// ---------------------------------------------------------------------------
// 3. Plugin constants – mirrors surecookie.php without bootstrapping WP hooks
// ---------------------------------------------------------------------------
define( 'SURECOOKIE_FILE', dirname( __DIR__, 2 ) . '/surecookie.php' );
define( 'SURECOOKIE_DIR', dirname( __DIR__, 2 ) . '/' );
define( 'SURECOOKIE_URL', 'http://example.com/wp-content/plugins/surecookie/' );
define( 'SURECOOKIE_VERSION', '0.0.1' );
define( 'SURECOOKIE_PREFIX', 'surecookie' );
define( 'SURECOOKIE_CAPABILITY', 'manage_options' );
define( 'SURECOOKIE_CONSENT_LOG_DB', 'surecookie_consent_log' );
define( 'SURECOOKIE_SETTINGS_OPTION', 'surecookie_settings' );
define( 'SURECOOKIE_ONBOARDING_OPTION', 'surecookie_onboarding_user_details' );
define( 'SURECOOKIE_ONBOARDING_COMPLETED_OPTION', 'surecookie_onboarding_completed' );
define( 'SURECOOKIE_SCANNED_DETAILS_OPTION', 'surecookie_scanned_details' );
define( 'SURECOOKIE_SCANNED_COOKIES_OPTION', 'surecookie_scanned_cookies' );
define( 'SURECOOKIE_SCANNED_LOGS_OPTION', 'surecookie_scanned_logs' );
define( 'SURECOOKIE_FIRST_SUCCESSFUL_SCAN_OPTION', 'surecookie_first_successful_scan' );
define( 'SURECOOKIE_NUDGES', 'surecookie_nudges' );

// ---------------------------------------------------------------------------
// 4. Additional WordPress function stubs not present in wordpress-override.php
// ---------------------------------------------------------------------------

if ( ! function_exists( 'apply_filters' ) ) {
	/**
	 * Stub: apply_filters – pass the value through unchanged, unless a test has
	 * registered a deterministic override via `$GLOBALS['__wp_filter_overrides']`.
	 *
	 * @param string $hook  Filter hook name.
	 * @param mixed  $value Value to filter.
	 * @return mixed
	 */
	function apply_filters( string $hook, $value ) {
		if ( isset( $GLOBALS['__wp_filter_overrides'][ $hook ] ) ) {
			return $GLOBALS['__wp_filter_overrides'][ $hook ];
		}
		return $value;
	}
}

if ( ! function_exists( '__' ) ) {
	/**
	 * Stub: translate – return the string unchanged.
	 *
	 * @param string $text   Text to translate.
	 * @param string $domain Text domain (unused in tests).
	 * @return string
	 */
	function __( string $text, string $domain = 'default' ): string {
		return $text;
	}
}

if ( ! function_exists( 'esc_html__' ) ) {
	/**
	 * Stub: escape and translate.
	 *
	 * @param string $text   Text to translate.
	 * @param string $domain Text domain (unused in tests).
	 * @return string
	 */
	function esc_html__( string $text, string $domain = 'default' ): string {
		return htmlspecialchars( $text, ENT_QUOTES, 'UTF-8' );
	}
}

if ( ! function_exists( 'absint' ) ) {
	/**
	 * Stub: absint – convert value to absolute positive integer.
	 *
	 * @param mixed $value Value to convert.
	 * @return int
	 */
	function absint( $value ): int {
		return abs( (int) $value );
	}
}

if ( ! function_exists( 'sanitize_textarea_field' ) ) {
	/**
	 * Stub: sanitize_textarea_field – return string unchanged in tests.
	 *
	 * @param string $str String to sanitize.
	 * @return string
	 */
	function sanitize_textarea_field( string $str ): string {
		return $str;
	}
}

if ( ! function_exists( 'sanitize_email' ) ) {
	/**
	 * Stub: sanitize_email – strip illegal characters from an email address.
	 *
	 * @param string $email Email address to sanitize.
	 * @return string
	 */
	function sanitize_email( string $email ): string {
		return (string) filter_var( $email, FILTER_SANITIZE_EMAIL );
	}
}

if ( ! function_exists( 'is_email' ) ) {
	/**
	 * Stub: is_email – validate an email address.
	 *
	 * @param string $email Email address to validate.
	 * @return string|false Sanitized email on success, false on failure.
	 */
	function is_email( string $email ) {
		return filter_var( $email, FILTER_VALIDATE_EMAIL );
	}
}

if ( ! function_exists( 'wp_doing_cron' ) ) {
	/**
	 * Stub: wp_doing_cron – returns false unless DOING_CRON is defined.
	 *
	 * @return bool
	 */
	function wp_doing_cron(): bool {
		return defined( 'DOING_CRON' ) && DOING_CRON;
	}
}

if ( ! function_exists( 'add_action' ) ) {
	/**
	 * Stub: add_action – no-op in unit tests.
	 *
	 * @param string   $tag           Hook name.
	 * @param callable $callback      Callback.
	 * @param int      $priority      Priority.
	 * @param int      $accepted_args Accepted argument count.
	 * @return bool
	 */
	function add_action( string $tag, callable $callback, int $priority = 10, int $accepted_args = 1 ): bool {
		return true;
	}
}

if ( ! function_exists( 'do_action' ) ) {
	/**
	 * Stub: do_action – no-op in unit tests.
	 *
	 * @param string $tag   Hook name.
	 * @param mixed  ...$args Arguments.
	 * @return void
	 */
	function do_action( string $tag, ...$args ): void {
	}
}

if ( ! function_exists( 'wp_parse_args' ) ) {
	/**
	 * Stub: wp_parse_args – merge user-defined args into defaults.
	 *
	 * @param array<string,mixed>|string $args     Values to merge.
	 * @param array<string,mixed>        $defaults Default values.
	 * @return array<string,mixed>
	 */
	function wp_parse_args( $args, $defaults = [] ): array {
		if ( is_string( $args ) ) {
			parse_str( $args, $parsed );
			$args = $parsed;
		}
		return array_merge( (array) $defaults, (array) $args );
	}
}

if ( ! function_exists( 'wp_json_encode' ) ) {
	/**
	 * Stub: wp_json_encode – JSON-encode a value.
	 *
	 * @param mixed $data    Data to encode.
	 * @param int   $options JSON encoding options.
	 * @param int   $depth   Maximum depth.
	 * @return string|false
	 */
	function wp_json_encode( $data, int $options = 0, int $depth = 512 ) {
		return json_encode( $data, $options, $depth );
	}
}

if ( ! function_exists( 'sanitize_key' ) ) {
	/**
	 * Stub: sanitize_key – lowercase, strip everything except alphanumeric and dashes.
	 *
	 * @param string $key Key to sanitize.
	 * @return string
	 */
	function sanitize_key( string $key ): string {
		return preg_replace( '/[^a-z0-9_\-]/', '', strtolower( $key ) ) ?? '';
	}
}

if ( ! function_exists( 'sanitize_html_class' ) ) {
	/**
	 * Stub: sanitize_html_class – strip characters not allowed in HTML class names.
	 *
	 * @param string $class    Class name to sanitize.
	 * @param string $fallback Fallback value if result is empty.
	 * @return string
	 */
	function sanitize_html_class( string $class, string $fallback = '' ): string {
		$sanitized = preg_replace( '/[^A-Za-z0-9_\-]/', '', $class ) ?? '';
		return $sanitized !== '' ? $sanitized : $fallback;
	}
}

if ( ! function_exists( 'esc_attr' ) ) {
	/**
	 * Stub: esc_attr – escape attribute value.
	 *
	 * @param string $text Text to escape.
	 * @return string
	 */
	function esc_attr( string $text ): string {
		return htmlspecialchars( $text, ENT_QUOTES, 'UTF-8' );
	}
}

if ( ! function_exists( 'esc_html' ) ) {
	/**
	 * Stub: esc_html – escape HTML content.
	 *
	 * @param string $text Text to escape.
	 * @return string
	 */
	function esc_html( string $text ): string {
		return htmlspecialchars( $text, ENT_QUOTES, 'UTF-8' );
	}
}

if ( ! function_exists( 'get_site_url' ) ) {
	/**
	 * Stub: get_site_url – return a predictable test URL.
	 *
	 * @param int    $blog_id Blog ID (unused in tests).
	 * @param string $path    Optional path to append.
	 * @param string $scheme  URL scheme (unused in tests).
	 * @return string
	 */
	function get_site_url( int $blog_id = 0, string $path = '', string $scheme = '' ): string {
		return 'http://example.com' . ( $path !== '' ? '/' . ltrim( $path, '/' ) : '' );
	}
}

if ( ! function_exists( 'wp_parse_url' ) ) {
	/**
	 * Stub: wp_parse_url – parse a URL and return a component or all parts.
	 *
	 * @param string $url       URL to parse.
	 * @param int    $component PHP_URL_* constant or -1 for all.
	 * @return string|int|null|false|array<string,mixed>
	 */
	function wp_parse_url( string $url, int $component = -1 ) {
		return parse_url( $url, $component );
	}
}

if ( ! function_exists( 'wp_send_json' ) ) {
	/**
	 * Stub: wp_send_json – capture the outgoing JSON payload for assertions.
	 *
	 * @param mixed    $data        Data to send.
	 * @param int|null $status_code HTTP status code (unused in tests).
	 * @return void
	 */
	function wp_send_json( $data, ?int $status_code = null ): void {
		$GLOBALS['__wp_send_json_last'] = $data;
	}
}

if ( ! function_exists( 'status_header' ) ) {
	/**
	 * Stub: status_header – no-op in unit tests.
	 *
	 * @param int    $code        HTTP status code.
	 * @param string $description Optional status description.
	 * @return void
	 */
	function status_header( int $code, string $description = '' ): void {
	}
}

if ( ! function_exists( 'add_shortcode' ) ) {
	/**
	 * Stub: add_shortcode – no-op in unit tests.
	 *
	 * @param string   $tag      Shortcode tag.
	 * @param callable $callback Callback function.
	 * @return void
	 */
	function add_shortcode( string $tag, callable $callback ): void {
	}
}

if ( ! function_exists( 'shortcode_atts' ) ) {
	/**
	 * Stub: shortcode_atts – merge user attributes with defaults.
	 *
	 * @param array<string,mixed> $pairs     Accepted attributes and their defaults.
	 * @param array<string,mixed> $atts      User-supplied attributes.
	 * @param string              $shortcode Shortcode tag (used in filter name).
	 * @return array<string,mixed>
	 */
	function shortcode_atts( array $pairs, $atts, string $shortcode = '' ): array {
		$atts = (array) $atts;
		$out  = [];
		foreach ( $pairs as $key => $default ) {
			$out[ $key ] = array_key_exists( $key, $atts ) ? $atts[ $key ] : $default;
		}
		return apply_filters( "shortcode_atts_{$shortcode}", $out, $pairs, $atts, $shortcode );
	}
}

if ( ! function_exists( 'current_time' ) ) {
	/**
	 * Stub: current_time – return current time in the requested format.
	 *
	 * @param string $type Format: 'mysql', 'timestamp', or PHP date format.
	 * @param bool   $gmt  Whether to use GMT time (unused in tests).
	 * @return string|int
	 */
	function current_time( string $type, bool $gmt = false ) {
		if ( $type === 'timestamp' || $type === 'U' ) {
			return time();
		}
		if ( $type === 'mysql' ) {
			return date( 'Y-m-d H:i:s' ); // phpcs:ignore WordPress.DateTime.RestrictedFunctions.date_date
		}
		return date( $type ); // phpcs:ignore WordPress.DateTime.RestrictedFunctions.date_date
	}
}

// ---------------------------------------------------------------------------
// WordPress Abilities API function stubs.
// ---------------------------------------------------------------------------

if ( ! function_exists( 'wp_register_ability' ) ) {
	/**
	 * Stub: wp_register_ability – capture calls for test assertions.
	 *
	 * @param string              $name Ability name.
	 * @param array<string,mixed> $args Ability arguments.
	 * @return void
	 */
	function wp_register_ability( string $name, array $args = [] ): void {
		$GLOBALS['__wp_register_ability_calls'][] = [
			'name' => $name,
			'args' => $args,
		];
	}
}

if ( ! function_exists( 'wp_register_ability_category' ) ) {
	/**
	 * Stub: wp_register_ability_category – capture calls for test assertions.
	 *
	 * @param string              $slug Category slug.
	 * @param array<string,mixed> $args Category arguments.
	 * @return void
	 */
	function wp_register_ability_category( string $slug, array $args = [] ): void {
		$GLOBALS['__wp_register_ability_category_calls'][] = [
			'slug' => $slug,
			'args' => $args,
		];
	}
}

if ( ! function_exists( 'esc_url_raw' ) ) {
	/**
	 * Stub: esc_url_raw – return the URL unchanged in tests.
	 *
	 * @param string $url      URL to sanitize.
	 * @param array  $protocols Optional allowed protocols.
	 * @return string
	 */
	function esc_url_raw( string $url, $protocols = null ): string {
		return $url;
	}
}

if ( ! function_exists( 'esc_url' ) ) {
	/**
	 * Stub: esc_url – return the URL unchanged in tests.
	 *
	 * @param string     $url       URL to escape.
	 * @param array|null $protocols Optional allowed protocols.
	 * @param string     $_context  Optional context.
	 * @return string
	 */
	function esc_url( string $url, $protocols = null, string $_context = 'display' ): string {
		return $url;
	}
}

if ( ! function_exists( 'add_query_arg' ) ) {
	/**
	 * Stub: add_query_arg – append query args to a URL.
	 *
	 * Supports the common two signatures: `add_query_arg( $args, $url )` and
	 * `add_query_arg( $key, $value, $url )`.
	 *
	 * @param mixed $key_or_args Key string or associative array of args.
	 * @param mixed $value_or_url Value (scalar) or URL (string when $key_or_args is array).
	 * @param mixed $url          URL when using the 3-arg form.
	 * @return string
	 */
	function add_query_arg( $key_or_args = null, $value_or_url = null, $url = null ): string {
		if ( is_array( $key_or_args ) ) {
			$args = $key_or_args;
			$base = (string) ( $value_or_url ?? '' );
		} else {
			$args = [ (string) $key_or_args => (string) $value_or_url ];
			$base = (string) ( $url ?? '' );
		}

		if ( '' === $base || empty( $args ) ) {
			return $base;
		}

		$separator = ( false === strpos( $base, '?' ) ) ? '?' : '&';
		return $base . $separator . http_build_query( $args );
	}
}

if ( ! function_exists( 'add_filter' ) ) {
	/**
	 * Stub: add_filter – no-op in unit tests.
	 *
	 * @param string   $tag           Hook name.
	 * @param callable $callback      Callback.
	 * @param int      $priority      Priority.
	 * @param int      $accepted_args Accepted argument count.
	 * @return bool
	 */
	function add_filter( string $tag, $callback, int $priority = 10, int $accepted_args = 1 ): bool {
		return true;
	}
}

// WordPress Object Cache stubs – simple in-memory implementation.
// ---------------------------------------------------------------------------

if ( ! function_exists( 'wp_cache_get' ) ) {
	/**
	 * Stub: wp_cache_get – retrieve a value from the in-memory cache.
	 *
	 * @param int|string $key   Cache key.
	 * @param string     $group Cache group.
	 * @param bool       $force Whether to force a fresh lookup (unused in tests).
	 * @param bool|null  $found Set to true if the key was found, false otherwise.
	 * @return mixed Cached value on success, false on failure.
	 */
	function wp_cache_get( $key, string $group = 'default', bool $force = false, &$found = null ) {
		$store = $GLOBALS['__wp_object_cache'] ?? [];
		if ( isset( $store[ $group ][ $key ] ) ) {
			$found = true;
			return $store[ $group ][ $key ];
		}
		$found = false;
		return false;
	}
}

if ( ! function_exists( 'wp_cache_set' ) ) {
	/**
	 * Stub: wp_cache_set – store a value in the in-memory cache.
	 *
	 * @param int|string $key    Cache key.
	 * @param mixed      $data   Data to cache.
	 * @param string     $group  Cache group.
	 * @param int        $expire Expiration in seconds (unused in tests).
	 * @return bool Always true.
	 */
	function wp_cache_set( $key, $data, string $group = 'default', int $expire = 0 ): bool {
		$GLOBALS['__wp_object_cache'][ $group ][ $key ] = $data;
		return true;
	}
}

if ( ! function_exists( 'wp_cache_delete' ) ) {
	/**
	 * Stub: wp_cache_delete – remove a value from the in-memory cache.
	 *
	 * @param int|string $key   Cache key.
	 * @param string     $group Cache group.
	 * @return bool True if the key existed, false otherwise.
	 */
	function wp_cache_delete( $key, string $group = 'default' ): bool {
		if ( isset( $GLOBALS['__wp_object_cache'][ $group ][ $key ] ) ) {
			unset( $GLOBALS['__wp_object_cache'][ $group ][ $key ] );
			return true;
		}
		return false;
	}
}

if ( ! function_exists( 'wp_cache_flush' ) ) {
	/**
	 * Stub: wp_cache_flush – clear the entire in-memory cache.
	 *
	 * @return bool Always true.
	 */
	function wp_cache_flush(): bool {
		$GLOBALS['__wp_object_cache'] = [];
		return true;
	}
}

if ( ! function_exists( 'wp_cache_incr' ) ) {
	/**
	 * Stub: wp_cache_incr – atomically increment a numeric cache value.
	 *
	 * Returns false if the key does not exist (mirrors Memcached/Redis behaviour
	 * that invalidate_query_cache() relies on for its initialization branch).
	 *
	 * @param int|string $key    Cache key.
	 * @param int        $offset Amount to increment by.
	 * @param string     $group  Cache group.
	 * @return int|false New value on success, false if key was absent.
	 */
	function wp_cache_incr( $key, int $offset = 1, string $group = 'default' ) {
		$current = wp_cache_get( $key, $group );
		if ( false === $current ) {
			return false;
		}
		$new = (int) $current + $offset;
		wp_cache_set( $key, $new, $group );
		return $new;
	}
}

// ---------------------------------------------------------------------------
// Minimal WP_Error stub — mirrors the subset of the real class that plugin
// code uses (constructor, get_error_code, get_error_message).
// ---------------------------------------------------------------------------
if ( ! class_exists( 'WP_Error' ) ) {
	/**
	 * Stub: WP_Error – minimal implementation for unit tests.
	 */
	class WP_Error {
		/** @var string */
		private $code;

		/** @var string */
		private $message;

		/** @var mixed */
		private $data;

		/**
		 * Constructor.
		 *
		 * @param string $code    Error code.
		 * @param string $message Error message.
		 * @param mixed  $data    Optional data.
		 */
		public function __construct( string $code = '', string $message = '', $data = '' ) {
			$this->code    = $code;
			$this->message = $message;
			$this->data    = $data;
		}

		public function get_error_code(): string {
			return $this->code;
		}

		public function get_error_message(): string {
			return $this->message;
		}

		/**
		 * @return mixed
		 */
		public function get_error_data() {
			return $this->data;
		}
	}
}

if ( ! function_exists( 'is_wp_error' ) ) {
	/**
	 * Stub: is_wp_error – type-check helper.
	 *
	 * @param mixed $thing Value to check.
	 * @return bool
	 */
	function is_wp_error( $thing ): bool {
		return $thing instanceof WP_Error;
	}
}

// ---------------------------------------------------------------------------
// Transient + user + password stubs (used by the Auth controller tests).
// ---------------------------------------------------------------------------
$GLOBALS['__wp_transient_store'] = [];

if ( ! function_exists( 'get_transient' ) ) {
	/**
	 * Stub: get_transient – read from in-memory transient store.
	 *
	 * @param string $key Transient key.
	 * @return mixed Stored value or false if missing.
	 */
	function get_transient( string $key ) {
		return $GLOBALS['__wp_transient_store'][ $key ] ?? false;
	}
}

if ( ! function_exists( 'set_transient' ) ) {
	/**
	 * Stub: set_transient – write to in-memory transient store.
	 *
	 * @param string $key        Transient key.
	 * @param mixed  $value      Value to store.
	 * @param int    $expiration Unused in tests.
	 * @return bool Always true.
	 */
	function set_transient( string $key, $value, int $expiration = 0 ): bool {
		$GLOBALS['__wp_transient_store'][ $key ] = $value;
		return true;
	}
}

if ( ! function_exists( 'delete_transient' ) ) {
	/**
	 * Stub: delete_transient – remove from in-memory transient store.
	 *
	 * @param string $key Transient key.
	 * @return bool True if existed, false otherwise.
	 */
	function delete_transient( string $key ): bool {
		if ( array_key_exists( $key, $GLOBALS['__wp_transient_store'] ) ) {
			unset( $GLOBALS['__wp_transient_store'][ $key ] );
			return true;
		}
		return false;
	}
}

if ( ! function_exists( 'wp_generate_password' ) ) {
	/**
	 * Stub: wp_generate_password – deterministic-length random-ish string.
	 *
	 * @param int  $length              Password length.
	 * @param bool $special_chars       Unused in tests.
	 * @param bool $extra_special_chars Unused in tests.
	 * @return string
	 */
	function wp_generate_password( int $length = 12, bool $special_chars = true, bool $extra_special_chars = false ): string {
		$chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
		$out   = '';
		for ( $i = 0; $i < $length; $i++ ) {
			$out .= $chars[ random_int( 0, strlen( $chars ) - 1 ) ];
		}
		return $out;
	}
}

if ( ! function_exists( 'get_current_user_id' ) ) {
	/**
	 * Stub: get_current_user_id – honors a global override so tests can vary.
	 *
	 * @return int
	 */
	function get_current_user_id(): int {
		return isset( $GLOBALS['__wp_current_user_id'] ) ? (int) $GLOBALS['__wp_current_user_id'] : 0;
	}
}

// ---------------------------------------------------------------------------
// WordPress time constants used by plugin code.
// ---------------------------------------------------------------------------
if ( ! defined( 'MINUTE_IN_SECONDS' ) ) {
	define( 'MINUTE_IN_SECONDS', 60 );
}
if ( ! defined( 'HOUR_IN_SECONDS' ) ) {
	define( 'HOUR_IN_SECONDS', 60 * MINUTE_IN_SECONDS );
}
if ( ! defined( 'DAY_IN_SECONDS' ) ) {
	define( 'DAY_IN_SECONDS', 24 * HOUR_IN_SECONDS );
}
if ( ! defined( 'WEEK_IN_SECONDS' ) ) {
	define( 'WEEK_IN_SECONDS', 7 * DAY_IN_SECONDS );
}

if ( ! function_exists( 'esc_html_e' ) ) {
	/**
	 * Stub: esc_html_e – echo the escaped, translated string.
	 *
	 * @param string $text   Text to translate.
	 * @param string $domain Text domain (unused in tests).
	 * @return void
	 */
	function esc_html_e( string $text, string $domain = 'default' ): void {
		echo htmlspecialchars( $text, ENT_QUOTES, 'UTF-8' );
	}
}

if ( ! function_exists( 'esc_attr_e' ) ) {
	/**
	 * Stub: esc_attr_e – echo the escaped (attribute-safe), translated string.
	 *
	 * @param string $text   Text to translate.
	 * @param string $domain Text domain (unused in tests).
	 * @return void
	 */
	function esc_attr_e( string $text, string $domain = 'default' ): void {
		echo htmlspecialchars( $text, ENT_QUOTES, 'UTF-8' );
	}
}

// ---------------------------------------------------------------------------
// ARRAY_A / OBJECT constants used by wpdb stubs.
// ---------------------------------------------------------------------------
if ( ! defined( 'ARRAY_A' ) ) {
	define( 'ARRAY_A', 'ARRAY_A' );
}

if ( ! defined( 'OBJECT' ) ) {
	define( 'OBJECT', 'OBJECT' );
}

// ---------------------------------------------------------------------------
// Minimal wpdb stub – lets Database\Base subclasses instantiate in tests.
// ---------------------------------------------------------------------------
if ( ! class_exists( 'wpdb' ) ) {
	/**
	 * Minimal wpdb stub for unit tests.
	 */
	class wpdb { // phpcs:ignore
		/** @var string */
		public $prefix = 'wp_';
		/** @var string */
		public $charset = 'utf8mb4';
		/** @var string */
		public $collate = 'utf8mb4_unicode_ci';
		/** @var int */
		public $insert_id = 1;

		/**
		 * Check capability.
		 *
		 * @param string $cap Capability to check.
		 * @return bool
		 */
		public function has_cap( string $cap ): bool {
			return true;
		}

		/**
		 * Prepare a SQL query.
		 *
		 * @param string $query SQL with %s/%d placeholders.
		 * @param mixed  ...$args Values to substitute.
		 * @return string
		 */
		/**
		 * Last prepared / executed query — mirrors the real wpdb public property
		 * so tests can assert on the SQL shape produced by prepare()/query().
		 *
		 * @var string
		 */
		public string $last_query = '';

		public function prepare( string $query, ...$args ): string {
			if ( empty( $args ) ) {
				$this->last_query = $query;
				return $query;
			}
			// Flatten nested arrays (WordPress core unpacks array args).
			$flat = [];
			foreach ( $args as $arg ) {
				if ( is_array( $arg ) ) {
					foreach ( $arg as $val ) {
						$flat[] = $val;
					}
				} else {
					$flat[] = $arg;
				}
			}
			foreach ( $flat as $arg ) {
				// %i = identifier (table/column name) → backtick-quoted in real WP.
				if ( preg_match( '/%i/', $query ) ) {
					$query = preg_replace( '/%i/', '`' . $arg . '`', $query, 1 ) ?? $query;
					continue;
				}
				$replacement = is_numeric( $arg ) ? (int) $arg : "'" . $arg . "'";
				$query       = preg_replace( '/%[sd]/', (string) $replacement, $query, 1 ) ?? $query;
			}
			$this->last_query = $query;
			return $query;
		}

		/**
		 * Run a raw query.
		 *
		 * @param string $query SQL to run.
		 * @return int
		 */
		public function query( string $query ): int {
			$this->last_query = $query;
			return 1;
		}

		/**
		 * Insert a row.
		 *
		 * @param string                $table  Table name.
		 * @param array<string,mixed>   $data   Column => value pairs.
		 * @param array<string>|null    $format Optional format specifiers.
		 * @return int
		 */
		public function insert( string $table, array $data, $format = null ): int {
			return 1;
		}

		/**
		 * Update rows.
		 *
		 * @param string              $table        Table name.
		 * @param array<string,mixed> $data         Column => value pairs.
		 * @param array<string,mixed> $where        WHERE clauses.
		 * @param mixed               $format       Optional format specifiers.
		 * @param mixed               $where_format Optional WHERE format specifiers.
		 * @return int
		 */
		public function update( string $table, array $data, array $where, $format = null, $where_format = null ): int {
			return 1;
		}

		/**
		 * Delete rows.
		 *
		 * @param string              $table        Table name.
		 * @param array<string,mixed> $where        WHERE clauses.
		 * @param mixed               $where_format Optional format specifiers.
		 * @return int
		 */
		public function delete( string $table, array $where, $where_format = null ): int {
			return 1;
		}

		/**
		 * Get multiple rows.
		 *
		 * @param string $query  SQL query.
		 * @param string $output Output type.
		 * @return array<mixed>
		 */
		public function get_results( string $query, string $output = OBJECT ): array {
			return [];
		}

		/**
		 * Get a single row.
		 *
		 * @param string $query  SQL query.
		 * @param string $output Output type.
		 * @return array<string,mixed>|null
		 */
		public function get_row( string $query, string $output = OBJECT ): ?array {
			return null;
		}

		/**
		 * Get a single column.
		 *
		 * @param string $query SQL query.
		 * @param int    $x    Column offset.
		 * @return array<mixed>
		 */
		public function get_col( string $query, int $x = 0 ): array {
			return [];
		}

		/**
		 * Escape LIKE wildcards.
		 *
		 * @param string $text Text to escape.
		 * @return string
		 */
		public function esc_like( string $text ): string {
			return addcslashes( $text, '_%\\' );
		}
	}
}

global $wpdb;
if ( ! isset( $wpdb ) ) {
	$wpdb = new wpdb(); // phpcs:ignore
}

// ---------------------------------------------------------------------------
// 5. SPL autoloader – mirrors the plugin's own autoload() method so that test
//    cases can use class-name imports without touching loader.php (which
//    registers WordPress hooks via add_action / register_activation_hook).
// ---------------------------------------------------------------------------
spl_autoload_register(
	static function ( string $class ): void {
		$namespace = 'SureCookie';

		if ( strpos( $class, $namespace ) !== 0 ) {
			return;
		}

		$filename = preg_replace(
			[ '/^' . $namespace . '\\\/', '/([a-z])([A-Z])/', '/_/', '/\\\/' ],
			[ '', '$1-$2', '-', DIRECTORY_SEPARATOR ],
			$class
		);

		if ( is_string( $filename ) ) {
			$filename = strtolower( $filename );
			$file     = SURECOOKIE_DIR . $filename . '.php';

			if ( is_readable( $file ) ) {
				require_once $file;
			}
		}
	}
);
