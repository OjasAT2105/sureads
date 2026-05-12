<?php
/**
 * Google Consent Mode - Whitelist Handler
 *
 * Handles whitelisting of Google scripts when GCM is enabled.
 * Prevents script/content blocking from blocking Google services
 * since GCM handles consent programmatically.
 *
 * @package SureCookie
 * @since 0.0.0-alpha.1
 */

namespace SureCookie\Inc\Modules\GoogleConsentMode;

use SureCookie\Inc\Functions\Settings;
use SureCookie\Inc\Modules\ScriptBlocking\Known_Scripts;
use SureCookie\Inc\Modules\ScriptBlocking\Utils as ScriptBlockingUtils;
use SureCookie\Inc\Traits\GetInstance;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Whitelist_Handler class.
 *
 * Whitelists Google services when Google Consent Mode is active.
 * This prevents double-blocking - GCM handles consent programmatically,
 * so scripts don't need to be blocked by the script blocker.
 *
 * Whitelist is dynamically loaded from server API (Known_Scripts),
 * controlled by 'gcm_compatible' flag on each service.
 *
 * @since 0.0.0-alpha.1
 */
class Whitelist_Handler {
	use GetInstance;

	/**
	 * Cached whitelist data.
	 *
	 * Structure: [
	 *   'services' => ['google-analytics', 'google-tag-manager', ...],
	 *   'patterns' => ['google-analytics.com', 'googletagmanager.com', ...]
	 * ]
	 *
	 * @var array{services: array<string>, patterns: array<string>}|null
	 */
	private ?array $whitelist_cache = null;

	/**
	 * Constructor.
	 *
	 * @since 0.0.0-alpha.1
	 */
	private function __construct() {
		$this->register_hooks();
	}

	/**
	 * Maybe whitelist a script from being blocked.
	 *
	 * @param bool   $skip     Whether to skip blocking (default false).
	 * @param string $src      Script source URL.
	 * @param string $name     Service name from known scripts.
	 * @param string $category Category name from known scripts.
	 * @return bool True to skip blocking, false to block.
	 * @since 0.0.0-alpha.1
	 */
	public function maybe_whitelist_script( $skip, $src, $name, $category ) {
		// If already marked to skip, don't override.
		if ( $skip ) {
			return $skip;
		}

		// Check if whitelisting should apply.
		if ( ! $this->should_whitelist() ) {
			return $skip;
		}

		// Check if this is a Google service.
		if ( $this->is_google_service( $src, $name ) ) {
			/**
			 * Filter: Allow developers to override Google script whitelisting.
			 *
			 * @param bool   $whitelist True to whitelist (skip blocking).
			 * @param string $src       Script source URL.
			 * @param string $name      Service name.
			 * @param string $category  Category name.
			 * @since 0.0.0-alpha.1
			 */
			return apply_filters( 'surecookie_gcm_whitelist_script', true, $src, $name, $category );
		}

		return $skip;
	}

	/**
	 * Maybe whitelist an iframe from being blocked.
	 *
	 * @param bool   $skip     Whether to skip blocking (default false).
	 * @param string $src      Iframe source URL.
	 * @param string $name     Service name from known scripts.
	 * @param string $category Category name from known scripts.
	 * @return bool True to skip blocking, false to block.
	 * @since 0.0.0-alpha.1
	 */
	public function maybe_whitelist_iframe( $skip, $src, $name, $category ) {
		// If already marked to skip, don't override.
		if ( $skip ) {
			return $skip;
		}

		// Check if whitelisting should apply.
		if ( ! $this->should_whitelist() ) {
			return $skip;
		}

		// Check if this is a Google service.
		if ( $this->is_google_service( $src, $name ) ) {
			/**
			 * Filter: Allow developers to override Google iframe whitelisting.
			 *
			 * @param bool   $whitelist True to whitelist (skip blocking).
			 * @param string $src       Iframe source URL.
			 * @param string $name      Service name.
			 * @param string $category  Category name.
			 * @since 0.0.0-alpha.1
			 */
			return apply_filters( 'surecookie_gcm_whitelist_iframe', true, $src, $name, $category );
		}

		return $skip;
	}

	/**
	 * Maybe whitelist an <embed> from being blocked.
	 *
	 * Parity with maybe_whitelist_iframe() — <embed> uses the same src URL
	 * semantics, so the whitelist logic delegates to the same helper.
	 *
	 * @param bool   $skip     Whether to skip blocking (default false).
	 * @param string $src      <embed> source URL.
	 * @param string $name     Service name from known scripts.
	 * @param string $category Category name from known scripts.
	 * @return bool True to skip blocking, false to block.
	 * @since 0.0.1-beta.2
	 */
	public function maybe_whitelist_embed( $skip, $src, $name, $category ) {
		if ( $skip ) {
			return $skip;
		}

		if ( ! $this->should_whitelist() ) {
			return $skip;
		}

		if ( $this->is_google_service( $src, $name ) ) {
			/**
			 * Filter: Allow developers to override Google <embed> whitelisting.
			 *
			 * @param bool   $whitelist True to whitelist (skip blocking).
			 * @param string $src       <embed> source URL.
			 * @param string $name      Service name.
			 * @param string $category  Category name.
			 * @since 0.0.1-beta.2
			 */
			return apply_filters( 'surecookie_gcm_whitelist_embed', true, $src, $name, $category );
		}

		return $skip;
	}

	/**
	 * Maybe whitelist an <object> from being blocked.
	 *
	 * Parity with maybe_whitelist_iframe() — for <object>, the resource URL
	 * arrives via the `data=` attribute but the matching logic against
	 * gcm_compatible patterns is identical.
	 *
	 * @param bool   $skip     Whether to skip blocking (default false).
	 * @param string $data     <object> resource URL.
	 * @param string $name     Service name from known scripts.
	 * @param string $category Category name from known scripts.
	 * @return bool True to skip blocking, false to block.
	 * @since 0.0.1-beta.2
	 */
	public function maybe_whitelist_object( $skip, $data, $name, $category ) {
		if ( $skip ) {
			return $skip;
		}

		if ( ! $this->should_whitelist() ) {
			return $skip;
		}

		if ( $this->is_google_service( $data, $name ) ) {
			/**
			 * Filter: Allow developers to override Google <object> whitelisting.
			 *
			 * @param bool   $whitelist True to whitelist (skip blocking).
			 * @param string $data      <object> resource URL.
			 * @param string $name      Service name.
			 * @param string $category  Category name.
			 * @since 0.0.1-beta.2
			 */
			return apply_filters( 'surecookie_gcm_whitelist_object', true, $data, $name, $category );
		}

		return $skip;
	}

	/**
	 * Register WordPress hooks.
	 *
	 * @return void
	 * @since 0.0.0-alpha.1
	 */
	private function register_hooks(): void {
		// Hook into script and embedded-content blocking filters.
		add_filter( 'surecookie_skip_script', [ $this, 'maybe_whitelist_script' ], 10, 4 );
		add_filter( 'surecookie_skip_iframe', [ $this, 'maybe_whitelist_iframe' ], 10, 4 );
		add_filter( 'surecookie_skip_embed', [ $this, 'maybe_whitelist_embed' ], 10, 4 );
		add_filter( 'surecookie_skip_object', [ $this, 'maybe_whitelist_object' ], 10, 4 );
	}

	/**
	 * Check if whitelisting should be applied.
	 *
	 * Whitelisting only applies when:
	 * 1. Google Consent Mode is enabled
	 * 2. Script or Content Blocking is enabled
	 *
	 * @return bool True if whitelisting should apply.
	 * @since 0.0.0-alpha.1
	 */
	private function should_whitelist() {
		// Check if GCM is enabled.
		if ( ! Settings::get( 'gcm_enabled' ) ) {
			return false;
		}

		// Check if script blocking or content blocking is enabled.
		// Use class_exists check since ScriptBlocking module might not be loaded.
		if ( ! class_exists( 'SureCookie\Inc\Modules\ScriptBlocking\Utils' ) ) {
			return false;
		}

		$resource_blocking_enabled = ScriptBlockingUtils::is_blocking_enabled();

		// Only whitelist if at least one blocking feature is enabled.
		if ( ! $resource_blocking_enabled ) {
			return false;
		}

		/**
		 * Filter: Allow developers to control when whitelisting applies.
		 *
		 * @param bool $should_whitelist Whether whitelisting should apply.
		 * @since 0.0.0-alpha.1
		 */
		return apply_filters( 'surecookie_gcm_should_whitelist', true );
	}

	/**
	 * Check if a service is GCM-compatible (should be whitelisted).
	 *
	 * @param string $src  Source URL.
	 * @param string $name Service name.
	 * @return bool True if service is GCM-compatible.
	 * @since 0.0.0-alpha.1
	 */
	private function is_google_service( $src, $name ) {
		// Build whitelist cache if not already built.
		if ( $this->whitelist_cache === null ) {
			$this->build_whitelist_cache();
		}

		// Safety check: Ensure cache was built successfully.
		if ( $this->whitelist_cache === null ) {
			return false;
		}

		// First, check by service name (most efficient - O(1) lookup).
		if ( in_array( $name, $this->whitelist_cache['services'], true ) ) {
			return true;
		}

		// Fallback: Check URL patterns (for external APIs that might not match name).
		if ( ! empty( $src ) ) {
			foreach ( $this->whitelist_cache['patterns'] as $pattern ) {
				if ( stripos( $src, $pattern ) !== false ) {
					return true;
				}
			}
		}

		return false;
	}

	/**
	 * Build whitelist cache from Known_Scripts data.
	 *
	 * Extracts all services with 'gcm_compatible' flag and their URL patterns.
	 * This is called once per request and cached in memory.
	 *
	 * @return void
	 * @since 0.0.0-alpha.1
	 */
	private function build_whitelist_cache(): void {
		// Initialize cache structure.
		$this->whitelist_cache = [
			'services' => [],
			'patterns' => [],
		];

		// Check if Known_Scripts class exists (Script Blocking module might not be loaded).
		if ( ! class_exists( 'SureCookie\Inc\Modules\ScriptBlocking\Known_Scripts' ) ) {
			return;
		}

		// Get all known scripts from API/fallback.
		$known_scripts = Known_Scripts::get_instance();
		$all_scripts   = $known_scripts->get_all_scripts();

		if ( empty( $all_scripts ) ) {
			return;
		}

		// Extract GCM-compatible services and patterns.
		foreach ( $all_scripts as $services ) {
			if ( ! is_array( $services ) ) {
				continue;
			}

			foreach ( $services as $service_key => $service ) {
				// Check if service is marked as GCM-compatible.
				if ( empty( $service['gcm_compatible'] ) ) {
					continue;
				}

				// Add service name to whitelist.
				$this->whitelist_cache['services'][] = $service_key;

				// Add script patterns.
				if ( ! empty( $service['scripts'] ) && is_array( $service['scripts'] ) ) {
					foreach ( $service['scripts'] as $pattern ) {
						$this->whitelist_cache['patterns'][] = $pattern;
					}
				}

				// Add iframe patterns.
				if ( ! empty( $service['iframes'] ) && is_array( $service['iframes'] ) ) {
					foreach ( $service['iframes'] as $pattern ) {
						$this->whitelist_cache['patterns'][] = $pattern;
					}
				}
			}
		}

		// Remove duplicates and re-index.
		$this->whitelist_cache['services'] = array_values( array_unique( $this->whitelist_cache['services'] ) );
		$this->whitelist_cache['patterns'] = array_values( array_unique( $this->whitelist_cache['patterns'] ) );

		/**
		 * Filter: Allow developers to modify the GCM whitelist cache.
		 *
		 * @param array{services: array<string>, patterns: array<string>} $whitelist_cache Whitelist data.
		 * @since 0.0.0-alpha.1
		 */
		$this->whitelist_cache = apply_filters( 'surecookie_gcm_whitelist_cache', $this->whitelist_cache );
	}
}
