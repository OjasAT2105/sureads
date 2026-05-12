<?php

// Override WordPress functions for testing
function plugin_dir_path( string $file ): string {
    return '/path/to/plugin/';
}

function plugins_url( string $path = '', string $plugin = '' ): string {
    return 'http://example.com/wp-content/plugins/' . $path;
}

function plugin_basename( string $file ): string {
    return 'plugin/plugin.php';
}

/**
 * @param string $option
 * @param mixed $default
 * @return mixed
 */
/**
 * In-memory option store for stateful get/update/delete during tests.
 *
 * @var array<string, mixed>
 */
$GLOBALS['__wp_options_store'] = [];

function get_option( string $option, $default = false ) {
    // Return from in-memory store if previously set via update_option.
    if ( array_key_exists( $option, $GLOBALS['__wp_options_store'] ) ) {
        return $GLOBALS['__wp_options_store'][ $option ];
    }

    // Return default values for SureCookie options
    switch ( $option ) {
        case 'sure_consent_cookie_categories':
            return '[{"id":"essential","name":"Essential Cookies","description":"These cookies are necessary for the website to function and cannot be switched off.","icon":"Shield","required":true},{"id":"functional","name":"Functional Cookies","description":"These cookies enable the website to provide enhanced functionality and personalization.","icon":"Settings","required":true},{"id":"analytics","name":"Analytics Cookies","description":"These cookies allow us to count visits and traffic sources so we can measure and improve the performance of our site.","icon":"BarChart3","required":true},{"id":"marketing","name":"Marketing Cookies","description":"These cookies may be set through our site by our advertising partners.","icon":"Target","required":true},{"id":"uncategorized","name":"Uncategorized Cookies","description":"These are cookies that do not fit into any of the other categories.","icon":"FolderOpen","required":true}]';
        case 'sure_consent_consent_logging_enabled':
            return true;
        case 'sure_consent_banner_enabled':
            return true;
        case 'sure_consent_custom_css':
            return '';
        case 'sure_consent_custom_cookies':
            return '[]';
        default:
            return $default;
    }
}

/**
 * @param string $option
 * @param mixed $value
 * @param bool|null $autoload
 * @return bool
 */
function update_option( string $option, $value, $autoload = null ): bool {
    $GLOBALS['__wp_options_store'][ $option ] = $value;
    return true;
}

function delete_option( string $option ): bool {
    unset( $GLOBALS['__wp_options_store'][ $option ] );
    return true;
}

/**
 * @param mixed $action
 * @return string
 */
function wp_create_nonce( $action = -1 ): string {
    return 'dummy_nonce';
}

/**
 * @param string $nonce
 * @param mixed $action
 * @return bool
 */
function wp_verify_nonce( string $nonce, $action = -1 ): bool {
    // Tests can force a specific return value via a global override.
    if ( array_key_exists( '__wp_verify_nonce_return', $GLOBALS ) ) {
        return (bool) $GLOBALS['__wp_verify_nonce_return'];
    }
    return true;
}

function current_user_can( string $capability ): bool {
    // Tests can force a specific return value via a global override.
    if ( array_key_exists( '__wp_current_user_can_return', $GLOBALS ) ) {
        return (bool) $GLOBALS['__wp_current_user_can_return'];
    }
    return true;
}

/**
 * @return array<string, array<string, string>>
 */
function get_plugins(): array {
    return array();
}

/**
 * @param mixed $data
 * @return void
 */
function wp_send_json_success( $data = null ): void {
    return;
}

/**
 * @param mixed $data
 * @return void
 */
function wp_send_json_error( $data = null ): void {
    return;
}

/**
 * @param string $message
 * @param string $title
 * @param array<string, mixed> $args
 * @return void
 */
function wp_die( string $message = '', string $title = '', array $args = array() ): void {
    return;
}

function sanitize_text_field( string $str ): string {
    return $str;
}
