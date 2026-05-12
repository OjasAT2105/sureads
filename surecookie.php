<?php
/**
 * Plugin Name: SureCookie
 * Plugin URI: https://surecookie.com
 * Description: Real cookie consent for WordPress. Browser-based scanning, smart categorization, strict script blocking, and consent logs stored in your database.
 * Author: SureCookie
 * Author URI: https://surecookie.com/
 * Version: 0.0.1-beta.2
 * License: GPL-2.0-or-later
 * Text Domain: surecookie
 * Requires at least: 6.7
 * Requires PHP: 7.4
 * Tested up to: 6.9
 *
 * @package surecookie
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Define the plugin constants.
 */
define( 'SURECOOKIE_FILE', __FILE__ );
define( 'SURECOOKIE_BASE', plugin_basename( SURECOOKIE_FILE ) );
define( 'SURECOOKIE_DIR', plugin_dir_path( SURECOOKIE_FILE ) );
define( 'SURECOOKIE_URL', plugins_url( '/', SURECOOKIE_FILE ) );
define( 'SURECOOKIE_VERSION', '0.0.1-beta.2' );

/**
 * Define the necessary core constants.
 */
define( 'SURECOOKIE_PREFIX', 'surecookie' );
define( 'SURECOOKIE_CAPABILITY', 'manage_options' );
define( 'SURECOOKIE_CONSENT_LOG_DB', 'surecookie_consent_log' );
define( 'SURECOOKIE_SETTINGS_OPTION', 'surecookie_settings' );
define( 'SURECOOKIE_ONBOARDING_OPTION', 'surecookie_onboarding_user_details' );
define( 'SURECOOKIE_ONBOARDING_COMPLETED_OPTION', 'surecookie_onboarding_completed' );
define( 'SURECOOKIE_SCANNED_DETAILS_OPTION', 'surecookie_scanned_details' );
define( 'SURECOOKIE_SCANNED_COOKIES_OPTION', 'surecookie_scanned_cookies' );
define( 'SURECOOKIE_SCANNED_LOGS_OPTION', 'surecookie_scanned_logs' );
define( 'SURECOOKIE_SCANNED_RESOURCES_OPTION', 'surecookie_scanned_resources' );
define( 'SURECOOKIE_FIRST_SUCCESSFUL_SCAN_OPTION', 'surecookie_first_successful_scan' );
define( 'SURECOOKIE_BILLING_PORTAL', 'https://my.surecookie.com/' );
define( 'SURECOOKIE_WEBSITE', 'https://surecookie.com/' );

/**
 * Pro nudges option key.
 */
define( 'SURECOOKIE_NUDGES', 'surecookie_nudges' );

/**
 * Load the plugin.
 */
require_once 'loader.php';
