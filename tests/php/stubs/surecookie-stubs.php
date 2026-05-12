<?php

namespace SureCookie {
    /**
     * SureCookie_Loader
     *
     * Handles plugin initialization, autoloading, constants, and text domain loading.
     *
     * @since 0.0.1
     */
    class SureCookie_Loader
    {
        /**
         * Constructor.
         *
         * @since 0.0.1
         */
        public function __construct()
        {
        }
        /**
         * Get instance
         *
         * @since 0.0.1
         * @return SureCookie_Loader Instance of the class.
         */
        public static function get_instance()
        {
        }
        /**
         * Prevent Query Monitor from collecting textdomain errors.
         *
         * @param string $function_name The function that was called.
         * @param string $message The error message.
         * @param string $version The version.
         * @return void
         * @since 1.0.0
         */
        public function prevent_qm_collection($function_name, $message, $version): void
        {
        }
        /**
         * Suppress translation error.
         *
         * @param bool   $status       Status.
         * @param string $function_name Function name.
         * @param string $message      Message.
         * @param string $version      Version.
         *
         * @return bool
         * @since 1.0.0
         */
        public function suppress_translation_error($status, $function_name, $message, $version)
        {
        }
        /**
         * Define plugin constants.
         *
         * @since 0.0.1
         * @return void
         */
        public function define_constants(): void
        {
        }
        /**
         * Autoload plugin classes.
         *
         * @param string $class Class name.
         * @return void
         */
        public function autoload($class): void
        {
        }
        /**
         * Load routes.
         *
         * @since 0.0.1
         * @return void
         */
        public function load_routes(): void
        {
        }
        /**
         * Load plugin classes and initialize.
         *
         * @since 0.0.1
         * @return void
         */
        public function load_plugin(): void
        {
        }
        /**
         * Check if we should redirect.
         *
         * @since 0.0.1
         * @return void
         */
        public function activation_redirect(): void
        {
        }
        /**
         * Initialize database tables when a new site is created in multisite.
         *
         * @param \WP_Site $site The new site's object.
         * @since 0.0.1
         * @return void
         */
        public function initialize_new_site($site): void
        {
        }
        /**
         * Activation trigger.
         *
         * @since 0.0.1
         * @return void
         */
        public function activation(): void
        {
        }
        /**
         * Deactivation trigger.
         *
         * @since 0.0.1
         * @return void
         */
        public function deactivation(): void
        {
        }
    }
}
namespace SureCookie\Inc\Database {
    /**
     * DB initiator for SureCookie plugin.
     *
     * @since 0.0.1
     */
    class Init
    {
        /**
         * Returns an array of instances/objects of our custom tables.
         *
         * @since 0.0.1
         * @return array<string,\SureCookie\Inc\Database\Base>
         */
        public static function get_db_tables()
        {
        }
        /**
         * Initialize database tables for a new site in multisite.
         *
         * @param \WP_Site $site The new site's object.
         * @since 0.0.1
         * @return void
         */
        public static function initialize_new_site($site): void
        {
        }
        /**
         * Initialization
         *
         * @since 0.0.1
         */
        public static function create_db_tables(): void
        {
        }
    }
    /**
     * SureCookie Database Tables Base Class
     *
     * @since 0.0.1
     */
    abstract class Base
    {
        /**
         * WordPress Database class instance.
         *
         * @var \wpdb
         * @since 0.0.1
         */
        protected $wpdb;
        /**
         * Current database table.
         *
         * @var string
         * @since 0.0.1
         */
        protected $table_prefix;
        /**
         * Custom table suffix without any prefix. This needs to be overridden from child class. Final named as example 'surecookie_consent_log'.
         *
         * @var string
         * @since 0.0.1
         * @override
         */
        protected $table_suffix;
        /**
         * Init class.
         *
         * @since 0.0.1
         * @return void
         */
        public function __construct()
        {
        }
        /**
         * Fired when a new site is activated with a WPMU environment.
         *
         * @param \WP_Site $site The new site's object.
         * @since 0.0.1
         * @return void
         */
        public function initialize_site($site): void
        {
        }
        /**
         * Returns the current table schema.
         *
         * @since 0.0.1
         * @return array<string,array<mixed>>
         */
        abstract public function get_schema();
        /**
         * Current table columns definition to create table.
         *
         * @since 0.0.1
         * @return array<string>
         */
        abstract public function get_columns_definition();
        /**
         * Returns full table name.
         *
         * @since 0.0.1
         * @return string
         */
        public function get_tablename()
        {
        }
        /**
         * Conditionally returns current database charset or collate.
         *
         * @since 0.0.1
         * @return string
         */
        public function get_charset_collate()
        {
        }
        /**
         * Create table if it doesn't exist.
         *
         * @param array<string> $columns Array of columns.
         * @since 0.0.1
         * @return int|bool
         */
        public function create($columns = [])
        {
        }
        /**
         * Insert data.
         *
         * @param array<mixed>              $data Data to insert.
         * @param array<string>|string|null $format Optional format.
         * @since 0.0.1
         * @return int|false The id of the inserted entry, or false on error.
         */
        public function use_insert($data, $format = null)
        {
        }
        /**
         * Update a row data of current table.
         *
         * @param array<string,mixed> $data Data to update.
         * @param array<string,mixed> $where WHERE clauses.
         * @since 0.0.1
         * @return int|false The number of rows updated, or false on error.
         */
        public function use_update($data, $where)
        {
        }
        /**
         * Delete a row data of current table.
         *
         * @param array<string,mixed>  $where WHERE clauses.
         * @param array<string>|string $where_format Optional format.
         * @since 0.0.1
         * @return int|false The number of rows deleted, or false on error.
         */
        public function use_delete($where, $where_format = null)
        {
        }
        /**
         * Delete all data of current table.
         *
         * @since 0.0.1
         * @return int|false The number of rows deleted, or false on error.
         */
        public function use_delete_all()
        {
        }
        /**
         * Delete records older than a specified date based on a timestamp column.
         *
         * @param string $column   The timestamp column name to compare against.
         * @param int    $days     Number of days. Records older than this will be deleted.
         * @since 0.0.1
         * @return int|false The number of rows deleted, or false on error.
         */
        public function delete_older_than(string $column, int $days)
        {
        }
        /**
         * Retrieve results from the database.
         *
         * @param array<mixed>  $where_clauses Optional WHERE clauses.
         * @param string        $columns Optional columns to select.
         * @param array<string> $extra_queries Optional extra queries (must be sanitized SQL clauses like ORDER BY, LIMIT).
         * @param bool          $decode Optional whether to decode results.
         * @since 0.0.1
         * @return array<mixed> Results array.
         */
        public function get_results($where_clauses = [], $columns = '*', $extra_queries = [], $decode = true)
        {
        }
        /**
         * Retrieve a cached value by its key.
         *
         * @param string $key The cache key.
         * @since 0.0.2
         * @return mixed|null The cached value or null.
         */
        protected function cache_get($key)
        {
        }
        /**
         * Store a value in the cache.
         *
         * @param string $key The cache key.
         * @param mixed  $value The value to store.
         * @since 0.0.2
         * @return mixed The stored value.
         */
        protected function cache_set($key, $value)
        {
        }
        /**
         * Reset the cache.
         *
         * @since 0.0.1
         * @return void
         */
        protected function cache_reset(): void
        {
        }
        /**
         * Prepare WHERE clauses for a SQL query.
         *
         * @param array<mixed> $where_clauses WHERE conditions.
         * @since 0.0.1
         * @return array{sql: string, values: array<int, mixed>} The prepared WHERE clause data.
         */
        protected function prepare_where_clauses($where_clauses = []): array
        {
        }
        /**
         * Sanitize extra query clauses to prevent SQL injection.
         *
         * Only allows safe SQL clauses: ORDER BY, LIMIT, OFFSET, ASC, DESC.
         * Column names in ORDER BY are validated against the schema.
         *
         * @param array<string> $extra_queries Array of extra SQL clauses.
         * @since 0.0.2
         * @return array<string> Sanitized query clauses.
         */
        protected function sanitize_extra_queries(array $extra_queries): array
        {
        }
        /**
         * Prepare and format data based on the schema.
         *
         * @param array<mixed> $data Data to prepare.
         * @param bool         $skip_defaults Whether to skip defaults.
         * @since 0.0.1
         * @return array<array<mixed>> Prepared data and format.
         */
        protected function prepare_data($data, $skip_defaults = false)
        {
        }
        /**
         * Get the SQL format specifier based on data type.
         *
         * @param string $type The data type.
         * @since 0.0.1
         * @return string The SQL format specifier.
         */
        protected function get_format_by_datatype($type)
        {
        }
        /**
         * Decode data based on schema data types.
         *
         * @param array<mixed> $data Data to decode.
         * @since 0.0.1
         * @return array<mixed> Decoded data.
         */
        protected function decode_by_datatype($data)
        {
        }
        /**
         * Encode a value based on data type.
         *
         * @param mixed  $value The value to encode.
         * @param string $type The data type.
         * @since 0.0.1
         * @return mixed The encoded value.
         */
        protected function encode_by_datatype($value, $type)
        {
        }
    }
}
namespace SureCookie\Inc\Traits {
    /**
     * Trait GetInstance.
     *
     * Provides singleton pattern implementation for classes.
     *
     * @since 0.0.1
     */
    trait GetInstance
    {
        /**
         * Instance object.
         *
         * @var self|null Class Instance.
         */
        private static $instance = null;
        /**
         * Initiator
         *
         * @since 0.0.1
         * @return self initialized object of class.
         */
        public static function get_instance()
        {
        }
    }
}
namespace SureCookie\Inc\Database {
    /**
     * SureCookie Database ConsentLog Table Class.
     *
     * @since 0.0.1
     */
    class ConsentLog extends \SureCookie\Inc\Database\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * {@inheritDoc}
         *
         * @var string
         */
        protected $table_suffix = SURECOOKIE_CONSENT_LOG_DB;
        /**
         * {@inheritDoc}
         */
        public function get_schema()
        {
        }
        /**
         * {@inheritDoc}
         */
        public function get_columns_definition()
        {
        }
        /**
         * Add a new log entry to the database.
         *
         * @param array<mixed> $data An associative array of data for the new log. Must include 'id' and 'logs'.
         * @since 0.0.1
         * @return int|false The ID of the inserted entry, or false if insertion fails.
         */
        public static function add($data)
        {
        }
        /**
         * Delete an log entry by log ID.
         *
         * @param int $log_id Log ID to delete.
         * @since 0.0.1
         * @return int|false The number of rows deleted, or false on error.
         */
        public static function delete_by_log_id($log_id)
        {
        }
        /**
         * Delete multiple log entries by an array of log IDs in a single query.
         *
         * @param array<int> $log_ids Array of log IDs to delete.
         * @since 0.0.1-beta.1
         * @return int|false The number of rows deleted, or false on error.
         */
        public static function delete_by_log_ids(array $log_ids)
        {
        }
        /**
         * Retrieve log data by log ID.
         *
         * @param int $log_id The log ID of the consent log.
         * @since 0.0.1
         * @return array<mixed> An associative array representing the log, or an empty array if not found.
         */
        public static function get_by_log_id($log_id)
        {
        }
        /**
         * Retrieve all log entries for a given session ID, ordered by timestamp descending.
         *
         * @param string $session_id The session UUID.
         * @since 0.0.0-alpha.1
         * @return array<mixed> Array of log rows, or empty array if none found.
         */
        public static function get_by_session_id(string $session_id): array
        {
        }
        /**
         * Get filtered logs with search, action, country, and pagination.
         *
         * @param string $search  Search term matched against ip_address and session_id.
         * @param string $action  Filter by action type. Empty string returns all actions.
         * @param string $country Filter by country. Empty string returns all countries.
         * @param int    $limit   Number of results to return.
         * @param int    $offset  Number of results to skip.
         * @since 0.0.1
         * @return array<mixed> Array of log rows.
         */
        public static function get_filtered(string $search, string $action, string $country, int $limit, int $offset): array
        {
        }
        /**
         * Get total and per-action counts in a single query using conditional aggregation.
         *
         * Replaces N+1 separate COUNT queries with one aggregate query.
         *
         * @param string $search  Search term matched against ip_address and session_id.
         * @param string $country Filter by country. Empty string matches all countries.
         * @param string $action  Filter by action type. Empty string matches all actions.
         * @since 0.0.1
         * @return array{total: int, accepted: int, declined: int, partially_accepted: int}
         */
        public static function count_all_actions(string $search, string $country, string $action = ''): array
        {
        }
        /**
         * Delete consent logs older than specified days.
         *
         * @param int $days Number of days. Records older than this will be deleted. Must be positive.
         * @since 0.0.1
         * @return int|false The number of rows deleted, or false on error.
         *                   Returns false if: days <= 0, timestamp column not in schema,
         *                   strtotime fails, query preparation fails, or query execution fails.
         */
        public static function delete_logs_older_than(int $days)
        {
        }
        /**
         * Insert or update the consent record for a session.
         *
         * Uses INSERT … ON DUPLICATE KEY UPDATE so that concurrent requests carrying
         * the same session_id are collapsed into a single row atomically at the
         * database level, preventing the race condition where two simultaneous
         * requests both pass the "does this session exist?" check and both insert.
         *
         * The LAST_INSERT_ID(id) trick in the UPDATE clause ensures that
         * $wpdb->insert_id is populated with the existing row's id on update, not 0.
         *
         * @param string      $ip_address    Anonymized IP address.
         * @param int         $user_id       WordPress user ID (0 for guests).
         * @param string      $session_id    Session UUID — must be unique per visitor session.
         * @param string      $preferences   JSON-encoded consent preferences.
         * @param string      $action        Consent action (accepted|declined|partially_accepted).
         * @param string      $country       Country name derived from IP.
         * @param string|null $timestamp     UTC datetime string; defaults to current UTC time.
         * @param string|null $geo_preset_id Geo preset ID active when consent was recorded.
         * @since 0.0.1
         * @return int|false Row ID of the inserted or updated entry, or false on error.
         */
        public static function upsert($ip_address, $user_id, $session_id, $preferences, $action, $country, $timestamp = null, $geo_preset_id = null)
        {
        }
    }
}
namespace SureCookie\Inc\Traits {
    /**
     * IpManager
     *
     * @since 0.0.1
     */
    trait IpManager
    {
        /**
         * Static cache for country data to avoid duplicate API calls
         *
         * @var array<string, array{code: string, name: string}>|null
         */
        private static $country_cache = null;
        /**
         * Get country from IP address using Laravel MaxMind API
         *
         * @param string $ip The IP address to get country for.
         * @return string The country name (like 'India', 'United States', 'France').
         * @since 0.0.1
         */
        public static function get_country_from_ip($ip)
        {
        }
        /**
         * Get country name from IP address for consent logs and display
         *
         * @param string $ip The IP address to get country for.
         * @return string The country name (like 'India', 'United States', 'France').
         * @since 0.0.1
         */
        public static function get_country_name_from_ip($ip)
        {
        }
        /**
         * Anonymize an IP address using WordPress core's privacy function.
         *
         * IPv4: Zeros the last octet (e.g., 192.168.1.123 -> 192.168.1.0).
         * IPv6: Zeros the last 64 bits via inet_pton/inet_ntop.
         * Handles dual-stack (::ffff:0.0.1.x) and returns safe defaults for malformed IPs.
         *
         * @param string $ip The IP address to anonymize.
         * @since 0.0.1
         * @return string The anonymized IP address.
         */
        public static function anonymize_ip(string $ip): string
        {
        }
        /**
         * Get country data from IP address - returns both code and name with caching
         *
         * @param string $ip The IP address to get country for.
         * @return array{code: string, name: string} Country data array with code and name.
         * @since 0.0.1
         */
        private static function get_country_data($ip)
        {
        }
        /**
         * Hash an IP address for use as a privacy-safe cache key.
         *
         * Uses wp_hash() (HMAC with site-specific AUTH_KEY salt) so the hash
         * cannot be reversed via rainbow tables, unlike plain md5/sha256.
         *
         * @param string $ip The IP address to hash.
         * @return string A salted, irreversible hash of the IP.
         * @since 0.0.1
         */
        private static function hash_ip(string $ip): string
        {
        }
        /**
         * Check if IP is localhost.
         *
         * @param string $ip IP address to check.
         * @return bool True if private/localhost.
         * @since 0.0.1
         */
        private static function is_local_ip($ip)
        {
        }
        /**
         * Check if IP is private.
         *
         * @param string $ip IP address to check.
         * @return bool True if private/localhost.
         * @since 0.0.1
         */
        private static function is_private_ip($ip)
        {
        }
        /**
         * Get client's IP address.
         *
         * Uses REMOTE_ADDR by default (secure, cannot be spoofed).
         * Only trusts proxy headers when explicitly enabled via filter.
         *
         * @since 0.0.1
         * @return string Client IP address.
         */
        private static function get_client_ip(): string
        {
        }
        /**
         * Check if the given URL is a localhost or development site.
         *
         * @param string $url The site URL to check.
         * @since 0.0.1
         * @return bool True if localhost, false otherwise.
         */
        private static function is_local_url(string $url): bool
        {
        }
    }
}
namespace SureCookie\Inc\Utils {
    /**
     * Logger
     *
     * @since 0.0.1
     */
    class Logger
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Log an error message to the WordPress debug log.
         *
         * @param string $message The error message to log.
         * @param string $type    The type of log message. Can be 'log', 'error', or 'warning'.
         *
         * @return void
         * @since 0.0.1
         */
        public function log(string $message, string $type = 'log'): void
        {
        }
        /**
         * Save log.
         *
         * @param string $message Log message.
         * @return void
         * @since 0.0.1
         */
        public function save_log($message)
        {
        }
        /**
         * Get logs.
         *
         * @return array<int, string>
         * @since 0.0.1
         */
        public function get_log()
        {
        }
        /**
         * Cleanup logs.
         *
         * @return void
         * @since 0.0.1
         */
        public function cleanup_logs()
        {
        }
    }
    /**
     * Class LocalizeData
     *
     * Handles all localized script data for admin and frontend
     */
    class LocalizeData
    {
        /**
         * Get keyed map of UTM-tagged outbound marketing links.
         *
         * Each entry is `[ path, utm_content ]` and is expanded via
         * {@see Helper::get_marketing_link()} into a full URL with the standard
         * source / medium / campaign defaults. Keys are consumed by the React
         * helper `getSureCookieLink()` on the JS side.
         *
         * Includes both informational links (docs, support, branding) and Pro
         * upgrade pricing CTAs (keys prefixed `pricing_`). Callers on the JS side
         * resolve a single unified map, and marketing reports attribute by
         * `utm_content`.
         *
         * @return array<string, string> Map of edge identifier => URL.
         * @since x.x.x
         */
        public static function get_website_links(): array
        {
        }
        /**
         * Get admin localized data
         *
         * @return array<string, mixed> Admin localized data
         * @since 0.0.1
         */
        public static function get_admin_data(): array
        {
        }
        /**
         * Get frontend localized data
         *
         * @return array<string, mixed> Frontend localized data.
         * @since 0.0.1
         */
        public static function get_frontend_data(): array
        {
        }
        /**
         * Get onboarding localized data
         *
         * @return array<string, mixed> Onboarding localized data.
         * @since 0.0.1
         */
        public static function get_onboarding_data(): array
        {
        }
        /**
         * Localize admin script
         *
         * @param string $script_handle Script handle.
         * @param string $object_name   Object name for JavaScript.
         * @return void
         * @since 0.0.1
         */
        public static function localize_admin_script(string $script_handle, string $object_name = 'surecookieAdminData'): void
        {
        }
        /**
         * Localize frontend script
         *
         * @param string $script_handle Script handle.
         * @param string $object_name   Object name for JavaScript.
         * @return void
         * @since 0.0.1
         */
        public static function localize_frontend_script(string $script_handle, string $object_name = 'surecookiePublicSettings'): void
        {
        }
        /**
         * Localize onboarding script
         *
         * @param string $script_handle Script handle.
         * @param string $object_name   Object name for JavaScript.
         * @return void
         * @since 0.0.1
         */
        public static function localize_onboarding_script(string $script_handle, string $object_name = 'surecookieOnboardingData'): void
        {
        }
    }
    /**
     * Options - this class is for all plugin configuration settings.
     *
     * @since 0.0.1
     */
    class Options
    {
        /**
         * Get SureCookie's settings dataset with including type, default.
         *
         * @return array<string, mixed>
         * @since 0.0.1
         */
        public static function get_all_configurations()
        {
        }
        /**
         * Get frontend related settings. Skipping backend related settings & non-relevant configurations.
         *
         * @return array<string>
         * @since 0.0.1
         */
        public static function get_frontend_options()
        {
        }
        /**
         * Get option type.
         *
         * @param string $option Option.
         *
         * @return string
         * @since 0.0.1
         */
        public static function get_option_type($option)
        {
        }
    }
}
namespace SureCookie\Inc\Integrations {
    /**
     * Class Init
     *
     * Conditionally initializes available integrations.
     *
     * @since 0.0.0-alpha.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Constructor.
         *
         * Feature-gates each integration behind its own availability check.
         *
         * @since 0.0.0-alpha.1
         */
        public function __construct()
        {
        }
    }
}
namespace SureCookie\Inc\Integrations\Wordpress {
    /**
     * Class Init
     *
     * Hooks into the WordPress Abilities API lifecycle to register
     * the SureCookie category and individual abilities.
     *
     * @since 0.0.1-alpha.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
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
        public function __construct()
        {
        }
        /**
         * Register the SureCookie ability category.
         *
         * @return void
         * @since 0.0.1-alpha.1
         */
        public function register_category(): void
        {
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
        public function register_abilities(): void
        {
        }
    }
    /**
     * Class Actions
     *
     * Returns the list of ability classes to register.
     *
     * @since 0.0.1-alpha.1
     */
    class Actions
    {
        /**
         * Get the list of ability classes.
         *
         * Each entry must be a fully-qualified class name extending Base.
         * Filterable via 'surecookie_abilities_api_abilities' to allow
         * add-ons to register additional abilities.
         *
         * @return array<int, class-string<Base>>
         * @since 0.0.1-alpha.1
         */
        public static function get_abilities(): array
        {
        }
    }
    /**
     * Class Base
     *
     * Abstract base class for SureCookie ability implementations.
     *
     * @since 0.0.1-alpha.1
     */
    abstract class Base
    {
        /**
         * Execute the ability logic.
         *
         * Called by the WordPress Abilities API after input validation
         * and permission checking pass.
         *
         * @param mixed $input The validated input data.
         * @return mixed The result data.
         * @since 0.0.1-alpha.1
         */
        abstract public function execute($input = null);
        /**
         * Check if the current user has permission to execute this ability.
         *
         * Defaults to the plugin-wide SURECOOKIE_CAPABILITY ('manage_options').
         * Override in subclasses for more granular permission checks.
         *
         * @return bool
         * @since 0.0.1-alpha.1
         */
        public function check_permission(): bool
        {
        }
        /**
         * Register this ability with the WordPress Abilities API.
         *
         * Assembles all configuration from abstract and concrete methods,
         * then calls wp_register_ability().
         *
         * @link https://developer.wordpress.org/reference/functions/wp_register_ability/
         * @return void
         * @since 0.0.1-alpha.1
         */
        public function register(): void
        {
        }
        /**
         * Get the unique ability name.
         *
         * Must follow the "namespace/ability-name" format.
         * Example: 'surecookie/manage-settings'.
         *
         * @return string
         * @since 0.0.1-alpha.1
         */
        abstract protected function get_name(): string;
        /**
         * Get the human-readable label for this ability.
         *
         * @return string
         * @since 0.0.1-alpha.1
         */
        abstract protected function get_label(): string;
        /**
         * Get a detailed description of what the ability does.
         *
         * Should be descriptive enough for AI agents and automation
         * tools to understand the ability's purpose and usage.
         *
         * @return string
         * @since 0.0.1-alpha.1
         */
        abstract protected function get_description(): string;
        /**
         * Get the JSON Schema defining expected inputs.
         *
         * @link https://json-schema.org/
         * @return array<string, mixed>
         * @since 0.0.1-alpha.1
         */
        abstract protected function get_input_schema(): array;
        /**
         * Get the JSON Schema defining the output format.
         *
         * @link https://json-schema.org/
         * @return array<string, mixed>
         * @since 0.0.1-alpha.1
         */
        abstract protected function get_output_schema(): array;
        /**
         * Get MCP tool annotations for this ability.
         *
         * Annotations guide AI agents on how to safely invoke the ability.
         * Every subclass MUST override this method with accurate values.
         *
         * Keys:
         *   - priority       (float)  Execution cost signal: 1.0 = read-only, 2.0 = write, 3.0 = destructive.
         *   - readOnlyHint   (bool)   True if the ability only reads data and never modifies state.
         *   - destructiveHint(bool)   True if the ability can permanently delete or irreversibly modify data.
         *   - idempotentHint (bool)   True if calling multiple times with the same input produces the same result.
         *   - openWorldHint  (bool)   True if the ability contacts external services (APIs, SaaS, internet).
         *   - instructions   (string) Plain-text guidance for the AI on when and how to use this ability safely.
         *
         * @return array{priority: float, readOnlyHint: bool, destructiveHint: bool, idempotentHint: bool, openWorldHint: bool, instructions: string}
         * @since 0.0.1-alpha.1
         */
        abstract protected function get_annotations(): array;
        /**
         * Get the category slug for this ability.
         *
         * Defaults to the SureCookie category. Override in subclasses
         * to assign the ability to a different category.
         *
         * @return string
         * @since 0.0.1-alpha.1
         */
        protected function get_category(): string
        {
        }
        /**
         * Whether to expose this ability via the REST API.
         *
         * @return bool
         * @since 0.0.1-alpha.1
         */
        protected function show_in_rest(): bool
        {
        }
    }
}
namespace SureCookie\Inc\Integrations\Wordpress\Abilities {
    /**
     * Class ConsentLogs
     *
     * Provides read-only access to consent log records.
     *
     * @since 0.0.1-alpha.1
     */
    class ConsentLogs extends \SureCookie\Inc\Integrations\Wordpress\Base
    {
        /**
         * {@inheritDoc}
         *
         * @param mixed $input The validated input data.
         */
        public function execute($input = null)
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_name(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_label(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_description(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_annotations(): array
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_input_schema(): array
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_output_schema(): array
        {
        }
    }
    /**
     * Class CookieCategories
     *
     * Provides cookie category listing, creation, updating, and deletion.
     *
     * @since 0.0.1-alpha.1
     */
    class CookieCategories extends \SureCookie\Inc\Integrations\Wordpress\Base
    {
        /**
         * {@inheritDoc}
         *
         * @param mixed $input The validated input data.
         */
        public function execute($input = null)
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_name(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_label(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_description(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_annotations(): array
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_input_schema(): array
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_output_schema(): array
        {
        }
    }
    /**
     * Class SiteScanner
     *
     * Provides scan management capabilities.
     *
     * @since 0.0.1-alpha.1
     */
    class SiteScanner extends \SureCookie\Inc\Integrations\Wordpress\Base
    {
        /**
         * {@inheritDoc}
         *
         * @param mixed $input The validated input data.
         */
        public function execute($input = null)
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_name(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_label(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_description(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_annotations(): array
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_input_schema(): array
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_output_schema(): array
        {
        }
    }
    /**
     * Class CookieManagement
     *
     * Provides cookie listing, custom cookie CRUD, and scanned cookie recategorization.
     *
     * @since 0.0.1-alpha.1
     */
    class CookieManagement extends \SureCookie\Inc\Integrations\Wordpress\Base
    {
        /**
         * {@inheritDoc}
         *
         * @param mixed $input The validated input data.
         */
        public function execute($input = null)
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_name(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_label(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_description(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_annotations(): array
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_input_schema(): array
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_output_schema(): array
        {
        }
    }
    /**
     * Class ManageSettings
     *
     * Provides a unified get/set interface for all plugin settings.
     *
     * @since 0.0.1-alpha.1
     */
    class ManageSettings extends \SureCookie\Inc\Integrations\Wordpress\Base
    {
        /**
         * {@inheritDoc}
         *
         * @param mixed $input The validated input data.
         */
        public function execute($input = null)
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_name(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_label(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_description(): string
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_annotations(): array
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_input_schema(): array
        {
        }
        /**
         * {@inheritDoc}
         */
        protected function get_output_schema(): array
        {
        }
    }
}
namespace SureCookie\Inc\Integrations\Multilingual {
    /**
     * Init class.
     *
     * @since 0.0.1-beta.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Translatable string setting keys.
         *
         * Single source of truth used by both String_Registration
         * and Translation_Filter.
         *
         * @since 0.0.1-beta.1
         */
        public const TRANSLATABLE_KEYS = ['message_heading', 'message_description', 'accept_btn_text', 'accept_all_btn_text', 'decline_btn_text', 'preferences_btn_text', 'reconsent_button_label'];
        /**
         * Check if any supported multilingual plugin is active.
         *
         * @return bool
         * @since 0.0.1-beta.1
         */
        public static function is_multilingual_plugin_active(): bool
        {
        }
        /**
         * Check if WPML is active.
         *
         * @return bool
         * @since 0.0.1-beta.1
         */
        public static function is_wpml_active(): bool
        {
        }
        /**
         * Check if Polylang is active.
         *
         * @return bool
         * @since 0.0.1-beta.1
         */
        public static function is_polylang_active(): bool
        {
        }
    }
    /**
     * Translation_Filter class.
     *
     * @since 0.0.1-beta.1
     */
    class Translation_Filter
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Apply translations to frontend localized data.
         *
         * @param array<string, mixed> $data Frontend localized data.
         * @return array<string, mixed> Translated data.
         * @since 0.0.1-beta.1
         */
        public function translate_frontend_data(array $data): array
        {
        }
    }
    /**
     * String_Registration class.
     *
     * @since 0.0.1-beta.1
     */
    class String_Registration
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Register all banner strings with the active translation plugin.
         *
         * Uses merged settings (DB values + defaults) so that both
         * admin-customized and default strings appear in the
         * String Translations UI for translation.
         *
         * @return void
         * @since 0.0.1-beta.1
         */
        public function register_strings(): void
        {
        }
    }
}
namespace SureCookie\Inc\Integrations\WpConsentApi {
    /**
     * Consent_Handler class.
     *
     * @since 0.0.1-beta.1
     */
    class Consent_Handler
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Read the SureCookie consent cookie and push state to WP Consent API.
         *
         * This runs on every page load so that other plugins calling
         * wp_has_consent('marketing') get the correct answer based on
         * the user's SureCookie preferences.
         *
         * @return void
         * @since 0.0.1-beta.1
         */
        public function sync_consent_state(): void
        {
        }
        /**
         * Get the active consent model for the current visitor.
         *
         * Returns the core setting by default. The pro plugin's geo-location module
         * can override this via the `surecookie_active_consent_model` filter to
         * return the consent model from the matched geo preset.
         *
         * @return string 'opt-in' or 'opt-out'.
         * @since 0.0.1-beta.1
         */
        public static function get_active_consent_model(): string
        {
        }
        /**
         * Get the WP Consent API category for a SureCookie category.
         *
         * @param string $surecookie_category SureCookie category slug.
         * @return string WP Consent API consent type.
         * @since 0.0.1-beta.1
         */
        public static function map_category(string $surecookie_category): string
        {
        }
        /**
         * Build the full category map including any custom categories.
         *
         * Merges the default CATEGORY_MAP with custom categories from settings,
         * mapping each custom category via the filterable map_category() method.
         *
         * @return array<string, string> Full SureCookie → WP Consent API category map.
         * @since 0.0.1-beta.1
         */
        public static function get_full_category_map(): array
        {
        }
    }
    /**
     * Init class.
     *
     * Initializes the WP Consent API integration.
     *
     * @since 0.0.1-beta.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Return the consent type for WP Consent API.
         *
         * Maps SureCookie's consent_model setting to WP Consent API's consent type.
         * - 'opt-in' (GDPR) → 'optin' (deny by default)
         * - 'opt-out' (CCPA) → 'optout' (allow by default)
         *
         * @return string 'optin' or 'optout'.
         * @since 0.0.1-beta.1
         */
        public function get_consent_type(): string
        {
        }
    }
    /**
     * Actions class.
     *
     * @since 0.0.1-beta.1
     */
    class Actions
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Register SureCookie's own cookies with WP Consent API.
         *
         * This tells the WP Consent API what cookies SureCookie sets,
         * their purpose, and expiry — visible in consent API dashboards.
         *
         * @return void
         * @since 0.0.1-beta.1
         */
        public function register_cookies(): void
        {
        }
        /**
         * Add WP Consent API availability flag to frontend localized data.
         *
         * @param array<string> $frontend_keys The current frontend setting keys.
         * @return array<string>
         * @since 0.0.1-beta.1
         */
        public function add_frontend_options(array $frontend_keys): array
        {
        }
        /**
         * Add the WP Consent API category map to frontend localized data.
         *
         * Makes PHP the single source of truth for the SureCookie → WP Consent API
         * category mapping. JS reads `window.surecookiePublicSettings.wpConsentCategoryMap`.
         *
         * @param array<string, mixed> $data Frontend localized data.
         * @return array<string, mixed>
         * @since 0.0.1-beta.1
         */
        public function add_category_map_to_frontend(array $data): array
        {
        }
        /**
         * Add WP Consent API settings to the plugin settings dataset.
         *
         * @param array<string, mixed> $settings The current settings dataset.
         * @return array<string, mixed>
         * @since 0.0.1-beta.1
         */
        public function add_settings_to_dataset(array $settings): array
        {
        }
    }
}
namespace {
    /**
     * BSF analytics stat class.
     */
    class BSF_Analytics_Helper
    {
        /**
         * Check is error in the received response.
         *
         * @param object $response Received API Response.
         * @return array $result Error result.
         */
        public static function is_api_error($response)
        {
        }
        /**
         * Get API headers
         *
         * @since 1.1.6
         * @return array<string, string>
         */
        public static function get_api_headers()
        {
        }
        /**
         * Get API URL for sending analytics.
         *
         * @return string API URL.
         * @since 1.0.0
         */
        public static function get_api_url()
        {
        }
        /**
         * Check if the current screen is allowed for the survey.
         *
         * This function checks if the current screen is one of the allowed screens for displaying the survey.
         * It uses the `get_current_screen` function to get the current screen information and compares it with the list of allowed screens.
         *
         * @since 1.1.6
         * @return bool True if the current screen is allowed, false otherwise.
         */
        public static function is_allowed_screen()
        {
        }
    }
    /**
     * BSF Analytics Events Class.
     *
     * @since 1.1.21
     */
    class BSF_Analytics_Events
    {
        /**
         * Constructor.
         *
         * @param string $slug            Plugin slug (e.g. 'sureforms', 'astra').
         * @param array  $option_resolver Optional. Custom callbacks for option storage.
         *                                 'get'    => callable( $key, $default ) — retrieve an option.
         *                                 'update' => callable( $key, $value )   — persist an option.
         *                                 When omitted, uses get_option( '{slug}_{key}' ) / update_option( '{slug}_{key}' ).
         * @since 1.1.21
         */
        public function __construct($slug, $option_resolver = array())
        {
        }
        /**
         * Track an event. By default, skips if already tracked or pending (one-time semantics).
         * When $force is true, the event is treated as retrackable — bypasses the post-send
         * dedup check and overwrites any pending entry with the same name. Useful for
         * recurring events like `plugin_updated` where the latest value should always win.
         * Only stores temporary data — cleaned up after analytics send.
         *
         * @param string               $event_name  Event identifier.
         * @param string               $event_value Primary value (version, form ID, mode, etc.).
         * @param array<string, mixed> $properties  Additional context as key-value pairs. Values are stored as-is — sanitization is the caller's responsibility.
         * @param bool                 $force       When true, bypass pushed dedup and overwrite pending entry. Default false.
         * @since 1.1.21
         * @since 1.1.25 Added the $force parameter.
         * @return void
         */
        public function track($event_name, $event_value = '', $properties = array(), $force = \false)
        {
        }
        /**
         * Flush pending events: returns them for the payload, then cleans up.
         *
         * After this call:
         * - usage_events_pending is EMPTY (full event data deleted).
         * - usage_events_pushed has event_name strings added (minimal dedup).
         *
         * @since 1.1.21
         * @return array Pending events to include in payload. Empty if none.
         */
        public function flush_pending()
        {
        }
        /**
         * Remove specific event names from the pushed dedup flag, allowing them to be re-tracked.
         *
         * Pass an array of event names to remove only those entries.
         * Pass an empty array (or omit) to clear all pushed events.
         *
         * @param array<string> $event_names Event names to remove. Empty = clear all.
         * @since 1.1.21
         * @return void
         */
        public function flush_pushed($event_names = array())
        {
        }
        /**
         * Check if an event has already been tracked (sent or pending).
         *
         * @param string $event_name Event identifier.
         * @since 1.1.21
         * @return bool
         */
        public function is_tracked($event_name)
        {
        }
    }
    /**
     * BSF analytics stat class.
     */
    class BSF_Analytics_Stats
    {
        /**
         * Create only once instance of a class.
         *
         * @return object
         * @since 1.0.0
         */
        public static function instance()
        {
        }
        /**
         * Get stats.
         *
         * @return array stats data.
         * @since 1.0.0
         */
        public function get_stats()
        {
        }
        /**
         * Format plugin data.
         *
         * @param string $plugin plugin.
         * @return array formatted plugin data.
         * @since 1.0.0
         */
        public function format_plugin($plugin)
        {
        }
    }
    /**
     * BSF analytics
     */
    class BSF_Analytics
    {
        /**
         * Member Variable
         *
         * @var string Usage tracking document URL
         */
        public $usage_doc_link = 'https://store.brainstormforce.com/usage-tracking/';
        /**
         * Setup actions, load files.
         *
         * @param array  $args entity data for analytics.
         * @param string $analytics_path directory path to analytics library.
         * @param float  $analytics_version analytics library version.
         * @since 1.0.0
         */
        public function __construct($args, $analytics_path, $analytics_version)
        {
        }
        /**
         * Function to load the deactivation survey form actions.
         *
         * @since 1.1.6
         * @return void
         */
        public function load_deactivation_survey_actions()
        {
        }
        /**
         * Setup actions for admin notice style and analytics cron event.
         *
         * @since 1.0.4
         */
        public function set_actions()
        {
        }
        /**
         * BSF Analytics URL
         *
         * @param string $analytics_path directory path to analytics library.
         * @return String URL of bsf-analytics directory.
         * @since 1.0.0
         */
        public function get_analytics_url($analytics_path)
        {
        }
        /**
         * Enqueue Scripts.
         *
         * @since 1.0.0
         * @return void
         */
        public function enqueue_assets()
        {
        }
        /**
         * Send analytics API call.
         *
         * @since 1.0.0
         */
        public function send()
        {
        }
        /**
         * Check if usage tracking is enabled.
         *
         * @return bool
         * @since 1.0.0
         */
        public function is_tracking_enabled()
        {
        }
        /**
         * Check if WHITE label is enabled for BSF products.
         *
         * @param string $source source of analytics.
         * @return bool
         * @since 1.0.0
         */
        public function is_white_label_enabled($source)
        {
        }
        /**
         * Get usage doc link with UTM parameters.
         *
         * Appends product-specific UTM params to the default usage tracking URL
         * so we can attribute which plugin's link was clicked.
         *
         * @param string $product_key Product key (e.g., 'spectra', 'surerank').
         * @param string $context     Where the link appears ('notice' or 'settings').
         * @return string Full URL with UTM parameters.
         * @since 1.1.23
         */
        public function get_usage_doc_link($product_key, $context = 'notice')
        {
        }
        /**
         * Display admin notice for usage tracking.
         *
         * @since 1.0.0
         */
        public function option_notice()
        {
        }
        /**
         * Process usage tracking opt out.
         *
         * @since 1.0.0
         */
        public function handle_optin_optout()
        {
        }
        /**
         * Register usage tracking option in General settings page.
         *
         * @since 1.0.0
         */
        public function register_usage_tracking_setting()
        {
        }
        /**
         * Sanitize Callback Function
         *
         * @param bool $input Option value.
         * @since 1.0.0
         */
        public function sanitize_option($input)
        {
        }
        /**
         * Print settings field HTML.
         *
         * @param array $args arguments to field.
         * @since 1.0.0
         */
        public function render_settings_field_html($args)
        {
        }
        /**
         * Schedule/unschedule cron event on updation of option.
         *
         * @param string $old_value old value of option.
         * @param string $value value of option.
         * @param string $option Option name.
         * @since 1.0.0
         */
        public function update_analytics_option_callback($old_value, $value, $option)
        {
        }
        /**
         * Analytics option add callback.
         *
         * @param string $option Option name.
         * @param string $value value of option.
         * @since 1.0.0
         */
        public function add_analytics_option_callback($option, $value)
        {
        }
        /**
         * Send analytics track event if tracking is enabled.
         *
         * @since 1.0.0
         */
        public function maybe_track_analytics()
        {
        }
        /**
         * Save analytics option to network.
         *
         * @param string $option name of option.
         * @param string $value value of option.
         * @since 1.0.0
         */
        public function add_option_to_network($option, $value)
        {
        }
        /**
         * Function to load the deactivation survey form on the admin footer.
         *
         * This function checks if the Deactivation_Survey_Feedback class exists and if so, it loads the deactivation survey form.
         * The form is configured with specific settings for plugin. Example: For CartFlows, including the source, logo, plugin slug, title, support URL, description, and the screen on which to show the form.
         *
         * @since 1.1.6
         * @return void
         */
        public function load_deactivation_survey_form()
        {
        }
        /**
         * Function to add plugin slugs to Deactivation Survey vars for JS operations.
         *
         * @param array $vars UDS vars array.
         * @return array Modified UDS vars array with plugin slugs.
         * @since 1.1.6
         */
        public function add_slugs_to_uds_vars($vars)
        {
        }
    }
    /**
     * Class Deactivation_Survey_Feedback.
     */
    class Deactivation_Survey_Feedback
    {
        /**
         * Initiator
         *
         * @since 1.1.6
         * @return object initialized object of class.
         */
        public static function get_instance()
        {
        }
        /**
         * Constructor
         */
        public function __construct()
        {
        }
        /**
         * Render feedback HTML on plugins.php admin page only.
         *
         * This function renders the feedback form HTML on the plugins.php admin page.
         * It takes an optional string parameter $id for the form wrapper ID and an optional array parameter $args for customizing the form.
         *
         * @since 1.1.6
         * @param array $args Optional. Custom arguments for the form. Defaults to an empty array.
         * @return void
         */
        public static function show_feedback_form(array $args = array())
        {
        }
        /**
         * Load form styles.
         *
         * This function loads the necessary styles for the feedback form.
         *
         * @since 1.1.6
         * @return void
         */
        public static function load_form_styles()
        {
        }
        /**
         * Sends plugin deactivation feedback to the server.
         *
         * This function checks the user's permission and verifies the nonce for the request.
         * If the checks pass, it sends the feedback data to the server for processing.
         *
         * @return void
         */
        public function send_plugin_deactivate_feedback()
        {
        }
        /**
         * Get the array of default reasons.
         *
         * @return array Default reasons.
         */
        public static function get_default_reasons()
        {
        }
    }
    /**
     * UTM Analytics class
     *
     * @since 1.1.10
     */
    class BSF_UTM_Analytics
    {
        /**
         * This function will help to determine if provided slug is a valid bsf product or not,
         * This way we will maintain consistency through out all our products.
         *
         * @param string $slug unique slug of the product which can be used for referer, product.
         * @since 1.1.10
         * @return boolean
         */
        public static function is_valid_bsf_product_slug($slug)
        {
        }
        /**
         * This function updates value of referer and product in option
         * bsf_product_referer in form of key value pair as 'product' => 'referer'
         *
         * @param string $referer slug of the product which is refering another product.
         * @param string $product slug of the product which is refered.
         * @since 1.1.10
         * @return void
         */
        public static function update_referer($referer, $product)
        {
        }
        /**
         * This function will  add utm_args to pro link or purchase link
         * added utm_source by default additional utm_args such as utm_medium etc can be provided to generate location specific links
         *
         * @param string $link Ideally this should be product site link where utm_params can be tracked.
         * @param string $product Product slug whose utm_link need to be created.
         * @param mixed  $utm_args additional args to be passed ex: [ 'utm_medium' => 'dashboard'].
         * @since 1.1.10
         * @return string
         */
        public static function get_utm_ready_link($link, $product, $utm_args = [])
        {
        }
    }
    /**
     * Class BSF_Analytics_Loader.
     */
    class BSF_Analytics_Loader
    {
        /**
         * Get instace of class.
         *
         * @return object
         */
        public static function get_instance()
        {
        }
        /**
         * Constructor
         */
        public function __construct()
        {
        }
        /**
         * Set entity for analytics.
         *
         * @param string $data Entity attributes data.
         * @return void
         */
        public function set_entity($data)
        {
        }
        /**
         * Load Analytics library.
         *
         * @return void
         */
        public function load_analytics()
        {
        }
    }
}
namespace NPS_Survey {
    /**
     * Plugin_Loader
     *
     * @since 1.0.0
     */
    class NPS_Survey_Plugin_Loader
    {
        /**
         * Constructor
         *
         * @since 1.0.0
         */
        public function __construct()
        {
        }
        /**
         * Initiator
         *
         * @since 1.0.0
         * @return object initialized object of class.
         */
        public static function get_instance()
        {
        }
        /**
         * Autoload classes.
         *
         * @param string $class class name.
         * @return void
         */
        public function autoload($class): void
        {
        }
        /**
         * Load Files
         *
         * @since 1.0.0
         *
         * @return void
         */
        public function load_files(): void
        {
        }
    }
}
namespace {
    /**
     * Nps_Survey
     */
    class Nps_Survey
    {
        /**
         * Constructor.
         *
         * @since 1.0.0
         */
        public function __construct()
        {
        }
        /**
         * Initiator
         *
         * @since 1.0.0
         * @return object initialized object of class.
         */
        public static function get_instance()
        {
        }
        /**
         * Render NPS Survey.
         *
         * @param string       $id ID of the root element, should start with nps-survey- .
         * @param array<mixed> $vars Variables to be passed to the NPS.
         * @since 1.0.0
         * @return void
         */
        public static function show_nps_notice(string $id, array $vars = []): void
        {
        }
        /**
         * Generate and return the Google fonts url.
         *
         * @since 1.0.2
         * @return string
         */
        public static function google_fonts_url()
        {
        }
        /**
         * Load script.
         *
         * @param array<string> $show_on_screens An array of screen IDs where the scripts should be loaded.
         * @since 1.0.0
         * @return void
         */
        public static function editor_load_scripts($show_on_screens): void
        {
        }
        /**
         * Load all the required files in the importer.
         *
         * @since  1.0.0
         * @return void
         */
        public static function register_route(): void
        {
        }
        /**
         * Get the API URL.
         *
         * @since  1.0.0
         *
         * @return string
         */
        public static function get_api_domain()
        {
        }
        /**
         * Get api namespace
         *
         * @since 1.0.0
         * @return string
         */
        public static function get_api_namespace()
        {
        }
        /**
         * Get API headers
         *
         * @since 1.0.0
         * @return array<string, string>
         */
        public static function get_api_headers()
        {
        }
        /**
         * Check whether a given request has permission to read notes.
         *
         * @param  object $request WP_REST_Request Full details about the request.
         * @return object|bool
         */
        public static function get_item_permissions_check($request)
        {
        }
        /**
         * Method to determine if the NPS survey status update should be skipped for database option.
         *
         * @param string $nps_id NPS ID.
         * @param string $type Type of action (e.g., 'submit', 'dismiss').
         * @param array  $data Additional data related to the NPS survey.
         *
         * @since 1.0.13
         * @return bool
         * @phpstan-ignore-next-line
         */
        public static function should_skip_status_update($nps_id, $type, $data = array()): bool
        {
        }
        /**
         * Submit Ratings.
         *
         * @param \WP_REST_Request $request Request object.
         * @return void
         * @phpstan-ignore-next-line
         */
        public static function submit_rating($request)
        {
        }
        /**
         * Dismiss NPS Survey.
         *
         * @param \WP_REST_Request $request Request object.
         * @return void
         * @phpstan-ignore-next-line
         */
        public static function dismiss_nps_survey_panel($request)
        {
        }
        /**
         * Get dismiss status of NPS Survey.
         *
         * @param  string $plugin_slug slug of unique NPS Survey.
         * @return array<string, mixed>
         */
        public static function get_nps_survey_dismiss_status(string $plugin_slug)
        {
        }
        /**
         * Show status of NPS Survey.
         *
         * @param  string $plugin_slug slug of unique NPS Survey.
         * @param  int    $display_after number of days after which NPS Survey should be displayed.
         * @return bool
         */
        public static function is_show_nps_survey_form(string $plugin_slug, int $display_after)
        {
        }
        /**
         * Check if NPS Survey is enabled for admin only. Default is true.
         *
         * @since 1.0.13
         * @return bool
         */
        public static function is_nps_survey_enabled_for_admin_only()
        {
        }
        /**
         * Get NPS Dismiss Option Name.
         *
         * @param string $plugin_slug Plugin name.
         * @return string
         */
        public static function get_nps_id($plugin_slug)
        {
        }
    }
    /**
     * BSF_Admin_Notices
     *
     * Renamed from Astra_Notices. All runtime strings (AJAX action, nonce,
     * script handles, JS globals, CSS classes, option keys, ID prefixes) are
     * intentionally frozen at their original values so old plugin JS/CSS that
     * is already shipped continues to work without updates.
     *
     * @since 1.2.0
     */
    class BSF_Admin_Notices
    {
        /**
         * Initiator.
         *
         * @since 1.2.0
         * @return object initialized object of class.
         */
        public static function get_instance()
        {
        }
        /**
         * Constructor.
         *
         * @since 1.2.0
         */
        public function __construct()
        {
        }
        /**
         * Filters and returns a list of allowed tags and attributes for a given context.
         *
         * @param array  $allowedposttags array of allowed tags.
         * @param string $context Context type (explicit).
         * @since 1.2.0
         * @return array
         */
        public function add_data_attributes($allowedposttags, $context)
        {
        }
        /**
         * Add Notice.
         *
         * @since 1.2.0
         * @param array $args Notice arguments.
         * @return void
         */
        public static function add_notice($args = array())
        {
        }
        /**
         * Dismiss Notice.
         *
         * @since 1.2.0
         * @return void
         */
        public function dismiss_notice()
        {
        }
        /**
         * Enqueue Scripts.
         *
         * @since 1.2.0
         * @return void
         */
        public function enqueue_scripts()
        {
        }
        /**
         * Sort the notices based on the given priority of the notice.
         * This function is called from usort()
         *
         * @since 1.2.0
         * @param array $notice_1 First notice.
         * @param array $notice_2 Second Notice.
         * @return array
         */
        public function sort_notices($notice_1, $notice_2)
        {
        }
        /**
         * Display the notices in the WordPress admin.
         *
         * @since 1.2.0
         * @return void
         */
        public function show_notices()
        {
        }
        /**
         * Render a notice.
         *
         * @since 1.2.0
         * @param  array $notice Notice markup.
         * @return void
         */
        public static function markup($notice = array())
        {
        }
        /**
         * Get base URL for the library assets.
         *
         * @return mixed URL.
         */
        public static function get_url()
        {
        }
    }
}
namespace SureCookie\Inc\API {
    /**
     * Init
     *
     * @since 0.0.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Register API routes.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_routes(): void
        {
        }
    }
    /**
     * Base
     *
     * @since 0.0.1
     */
    abstract class Base extends \WP_REST_Controller
    {
        /**
         * Endpoint namespace.
         *
         * @var string
         */
        protected $namespace = 'surecookie/v1';
        /**
         * Constructor
         *
         * @since 0.0.1
         */
        public function __construct()
        {
        }
        /**
         * Get API namespace.
         *
         * @since 0.0.1
         * @return string
         */
        public function get_api_namespace()
        {
        }
        /**
         * Validate the nonce for REST API requests.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request The REST request object.
         * @return bool|WP_Error True if valid, WP_REST_Response if invalid.
         */
        public function validate_permission($request)
        {
        }
    }
    /**
     * Class Settings
     *
     * Handles this related REST API endpoints.
     */
    class Settings extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Route Get Admin Settings
         */
        protected const ADMIN_SETTINGS = '/admin/settings';
        /**
         * Route Get Frontend Settings
         */
        protected const FRONTEND_SETTINGS = '/frontend/settings';
        /**
         * Register API routes.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Get admin settings
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Request object.
         * @since 0.0.1
         * @return void
         */
        public function get_admin_settings($request): void
        {
        }
        /**
         * Update admin settings
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Request object.
         * @since 0.0.1
         * @return void
         */
        public function update_admin_settings($request): void
        {
        }
        /**
         * Update usage tracking setting based on opt-in status.
         *
         * @param array<string, mixed> $data The current settings dataset.
         * @since 0.0.1-beta.1
         * @return array<string, mixed> The modified settings dataset.
         */
        public function update_usage_tracking($data): array
        {
        }
        /**
         * Get frontend settings
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Request object.
         * @since 0.0.1
         * @return void
         */
        public function get_frontend_settings($request): void
        {
        }
    }
    /**
     * Class ConsentLogs
     *
     * Handles this related REST API endpoints.
     */
    class ConsentLogs extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance, \SureCookie\Inc\Traits\IpManager;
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
        public function register_routes(): void
        {
        }
        /**
         * Validate request origin for public consent logging endpoint.
         *
         * Allows empty referer values for privacy-focused browsers/extensions.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Request object.
         * @since 0.0.0-alpha.1
         * @return bool|WP_Error True when valid, error on invalid origin.
         */
        public function validate_origin($request)
        {
        }
        /**
         * Get admin settings
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Request object.
         * @since 0.0.1
         * @return void
         */
        public function get_consent_logs($request): void
        {
        }
        /**
         * Update admin settings
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Request object.
         * @since 0.0.1
         * @return void
         */
        public function update_consent_log($request): void
        {
        }
        /**
         * Get PDF prerequisites - returns all logs for the session of the given log ID.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Request object.
         * @since 0.0.1
         * @return void
         */
        public function get_pdf_prerequisites($request): void
        {
        }
        /**
         * Get unique countries
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Request object.
         * @since 0.0.1
         * @return void
         */
        public function get_unique_countries($request): void
        {
        }
        /**
         * Delete a log or multiple logs
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Request object.
         * @since 0.0.1
         * @return void
         */
        public function delete_consent_log($request): void
        {
        }
        /**
         * Delete all logs
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Request object.
         * @since 0.0.1
         * @return void
         */
        public function delete_all_consent_logs($request): void
        {
        }
    }
    /**
     * Class Cookies
     *
     * Handles cookie-related REST API endpoints.
     */
    class Cookies extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Route Get Logs
         */
        protected const GET_SCANNED_COOKIES = '/cookies/scanned-results';
        /**
         * Route Get Custom Cookies
         */
        protected const GET_CUSTOM_COOKIES = '/cookies/custom-cookies';
        /**
         * Route Create Custom Cookie
         */
        protected const CREATE_CUSTOM_COOKIE = '/cookies/custom-cookie';
        /**
         * Route Update Custom Cookie
         */
        protected const UPDATE_CUSTOM_COOKIE = '/cookies/custom-cookie/(?P<id>[a-zA-Z0-9_-]+)';
        /**
         * Route Delete Custom Cookie
         */
        protected const DELETE_CUSTOM_COOKIE = '/cookies/custom-cookie/(?P<id>[a-zA-Z0-9_-]+)';
        /**
         * Route Update Scanned Cookie Category
         */
        protected const UPDATE_SCANNED_COOKIE_CATEGORY = '/cookies/scanned-cookie/category';
        /**
         * Register API routes.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Get scanned cookies.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @return void
         */
        public function get_scanned_cookies($request): void
        {
        }
        /**
         * Get all custom cookies.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         * @return void
         */
        public function get_custom_cookies($request): void
        {
        }
        /**
         * Create a new custom cookie.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         * @return void
         */
        public function create_custom_cookie($request): void
        {
        }
        /**
         * Update an existing custom cookie.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         * @return void
         */
        public function update_custom_cookie($request): void
        {
        }
        /**
         * Delete a custom cookie.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         * @return void
         */
        public function delete_custom_cookie($request): void
        {
        }
        /**
         * Update category of a scanned cookie.
         *
         * Moves a cookie from one category to another in the scanned cookies option.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         * @return void
         */
        public function update_scanned_cookie_category($request): void
        {
        }
    }
    /**
     * Class CookieCategories
     *
     * Handles cookie category REST API endpoints.
     */
    class CookieCategories extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Route Get Cookie Categories
         */
        protected const GET_CATEGORIES = '/cookies/categories';
        /**
         * Route Create Cookie Category
         */
        protected const CREATE_CATEGORY = '/cookies/category';
        /**
         * Route Update Cookie Category
         */
        protected const UPDATE_CATEGORY = '/cookies/category/(?P<id>[a-zA-Z0-9_-]+)';
        /**
         * Route Delete Cookie Category
         */
        protected const DELETE_CATEGORY = '/cookies/category/(?P<id>[a-zA-Z0-9_-]+)';
        /**
         * Register API routes.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Get all cookie categories.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         * @return void
         */
        public function get_categories($request): void
        {
        }
        /**
         * Create a new cookie category.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         * @return void
         */
        public function create_category($request): void
        {
        }
        /**
         * Update an existing cookie category.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         * @return void
         */
        public function update_category($request): void
        {
        }
        /**
         * Delete a cookie category.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         * @return void
         */
        public function delete_category($request): void
        {
        }
    }
    /**
     * Class Plugin
     *
     * Handles this related REST API endpoints.
     */
    class Plugin extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Get conflicting plugins.
         */
        protected const CONFLICTING_PLUGINS = '/plugin/get-conflicts';
        /**
         * Route activate plugin.
         */
        protected const ACTIVATE_PLUGIN = '/plugin/activate';
        /**
         * Route deactivate plugin.
         */
        protected const DEACTIVATE_PLUGIN = '/plugin/deactivate';
        /**
         * Route get promotional plugins data.
         */
        protected const GET_PROMOTIONS = '/plugin/get-promotions';
        /**
         * Register API routes.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Get promotional plugins data.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         */
        public function get_promotional_plugins_data($request): void
        {
        }
        /**
         * Activate plugin helper.
         *
         * @param string $plugin_path Plugin path.
         * @return \WP_Error|null
         * @since 0.0.1
         */
        public function activate_plugin($plugin_path)
        {
        }
        /**
         * Activate plugin via REST.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         */
        public function get_plugin_activate($request): void
        {
        }
        /**
         * Deactivate plugin.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         */
        public function deactivate_plugin($request): void
        {
        }
        /**
         * Get plugins that can be conflicting with the main plugin.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.1
         */
        public function get_conflicting_plugins($request): void
        {
        }
    }
    /**
     * Class ScannedResources
     *
     * Handles REST API endpoints for scan-detected third-party resources.
     *
     * @since 0.0.0-alpha.2
     */
    class ScannedResources extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Route path.
         */
        protected const ROUTE = '/scanned-resources';
        /**
         * Register API routes.
         *
         * @since 0.0.0-alpha.2
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Get scan-detected resources.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         * @since 0.0.0-alpha.2
         * @return void
         */
        public function get_scanned_resources($request): void
        {
        }
    }
}
namespace SureCookie\Inc\Api {
    /**
     * Onboarding API module.
     *
     * @since 0.0.1
     */
    class Onboarding extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Route to save onboarding data.
         */
        protected const SAVE_ONBOARDING = '/onboarding/save';
        /**
         * Route to mark onboarding as complete.
         */
        protected const COMPLETE_ONBOARDING = '/onboarding/complete';
        /**
         * Register API routes.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Validation callback.
         *
         * @since 0.0.1
         * @param mixed $value The value to validate.
         * @return bool
         */
        public function validate_params($value): bool
        {
        }
        /**
         * Save onboarding data.
         *
         * @since 0.0.1
         * @param \WP_REST_Request<array<string, mixed>> $request $request The REST request.
         * @return void
         */
        public function save_onboarding_data($request): void
        {
        }
        /**
         * Mark onboarding as complete.
         *
         * @since 0.0.1
         * @param \WP_REST_Request<array<string, mixed>> $request $request The REST request.
         * @return void
         */
        public function mark_onboarding_complete($request): void
        {
        }
    }
}
namespace SureCookie\Inc\API {
    /**
     * Class ScanHistory
     *
     * Handles this related REST API endpoints.
     */
    class ScanHistory extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Route Get Logs
         */
        protected const GET_SCANNED_HISTORY = '/scan-history/get';
        /**
         * Register API routes.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Get scanned history
         *
         * @param \WP_REST_Request<array<string, mixed>> $request Full data about the request.
         */
        public function get_scanned_history($request): void
        {
        }
    }
    /**
     * Class Posts
     *
     * @since x.x.x
     */
    class Posts extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Register API routes.
         *
         * @since x.x.x
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Search published posts suitable for the Cookie Policy page picker.
         *
         * Defaults to the `page` post type only; the allowed list is extensible via
         * the `surecookie_searchable_post_types` filter. Results are ordered
         * alphabetically when no search term is given, or by relevance otherwise.
         *
         * @param WP_REST_Request $request Full data about the request.
         * @since x.x.x
         * @return void
         */
        public function search_posts(\WP_REST_Request $request): void
        {
        }
        /**
         * Return basic data for a single published post regardless of post type.
         *
         * @param WP_REST_Request $request Full data about the request.
         * @since x.x.x
         * @return void
         */
        public function get_post_by_id(\WP_REST_Request $request): void
        {
        }
    }
}
namespace SureCookie\Inc\Functions {
    /**
     * Update
     *
     * @since 0.0.1
     */
    class Update
    {
        /**
         * Update the option.
         *
         * @param string $option_name Option name.
         * @param mixed  $option_value Option value.
         * @param bool   $autoload     Whether to autoload the option.
         * @since 0.0.1
         * @return bool
         */
        public static function option($option_name, $option_value, $autoload = false)
        {
        }
    }
    /**
     * Settings - this class will handle all setting related values.
     *
     * @since 0.0.1
     */
    class Settings
    {
        /**
         * Get plugin default settings.
         *
         * @return array<string, mixed>
         * @since 0.0.1
         */
        public static function get_settings_defaults()
        {
        }
        /**
         * Get settings dataset - with defaults + DB merged preference.
         *
         * @return array<string, mixed>
         * @since 0.0.1
         */
        public static function get_settings_dataset()
        {
        }
        /**
         * Get public settings dataset - Retrieve only frontend oriented settings.
         *
         * @return array<string, mixed>
         * @since 0.0.1
         */
        public static function get_public_settings_dataset()
        {
        }
        /**
         * Get settings as per configuration wise.
         *
         * @param string $key Key to get the value.
         * @since 0.0.1
         * @return mixed
         */
        public static function get($key = '')
        {
        }
        /**
         * Update settings.
         *
         * @param  string $key      The option key.
         * @param  mixed  $value    Option value to update.
         * @return bool             Return the option value
         *
         * @since 0.0.1
         */
        public static function update($key, $value = true)
        {
        }
        /**
         * Get cleaned value.
         *
         * @param string $key   Key.
         * @param mixed  $value Value.
         *
         * @return mixed
         */
        public static function get_cleaned_value($key, $value)
        {
        }
    }
    /**
     * Get - This class will handle all functions to get data from database.
     *
     * @since 1.0.0
     */
    class Get
    {
        /**
         * Check whether current locale direction is RTL.
         *
         * @since 0.0.1
         * @return bool
         */
        public static function is_rtl(): bool
        {
        }
        /**
         * Get option
         * This function will get option
         *
         * @param string $option_name Option name.
         * @param mixed  $default     Default value.
         * @param string $format      Format.
         *
         * @since 1.0.0
         * @return mixed
         */
        public static function option($option_name, $default = false, $format = 'string')
        {
        }
        /**
         * Get cookie categories definitions.
         *
         * Single source of truth for all cookie category descriptions.
         * Returns associative array format to match database storage.
         *
         * @since 0.0.1
         * @return array<string, array<string, string|true>>
         */
        public static function default_cookie_categories()
        {
        }
        /**
         * Get default cookie categories keys only.
         *
         * @since 0.0.1
         * @return array<string>
         */
        public static function default_cookie_categories_keys()
        {
        }
        /**
         * Get unique ID - Applicable for cookies, categories.
         *
         * @param string $prefix Prefix.
         *
         * @since 0.0.1
         * @return string
         */
        public static function unique_id($prefix = '')
        {
        }
        /**
         * Get redirect URL if menu location changed.
         *
         * @param array<string, mixed> $sanitized_settings Sanitized settings payload.
         * @param mixed                $previous_top_level Previous value for top level menu setting.
         * @return string
         */
        public static function menu_redirect_url(array $sanitized_settings, $previous_top_level): string
        {
        }
        /**
         * Get formatted custom cookies - depending on cookie categorize separate out all custom cookies and return it to consider under scanned result.
         *
         * @since 0.0.1
         * @return array<list<array<string, mixed>>> Formatted custom cookies.
         */
        public static function formatted_custom_cookies()
        {
        }
        /**
         * Get color palette codes.
         *
         * @since 0.0.1
         * @return array<string, array<string, string>>
         */
        public static function color_palette_codes()
        {
        }
        /**
         * Get EU/EEA countries list (ISO 3166-1 alpha-2 codes).
         *
         * Single source of truth for EU countries used in geo-targeting.
         * This includes EU members, EEA countries, and other European countries
         * commonly included for GDPR compliance purposes.
         *
         * @since 0.0.1
         * @return array<string> Array of country codes.
         */
        public static function eu_countries(): array
        {
        }
        /**
         * Get nav menus list for re-consent menu integration.
         *
         * @since 0.0.1
         * @return array<int, array{id: string, name: string}> Array of nav menu items with id and name.
         */
        public static function nav_menus(): array
        {
        }
        /**
         * Get scanned cookies as a flat array with category field added to each cookie.
         *
         * @since 0.0.1
         * @return array<int, array<string, mixed>> Flat array of scanned cookies.
         */
        public static function all_scanned_cookies(): array
        {
        }
        /**
         * Get CSS variables for the active color palette.
         *
         * @since 0.0.1
         * @return string
         */
        public static function palette_root_css(): string
        {
        }
        /**
         * Get shared style which required for both frontend and in admin preview.
         *
         * @since 0.0.1
         * @return string $style_file CSS file name depending on RTL or LTR.
         */
        public static function shared_style_css()
        {
        }
        /**
         * Get admin style.
         *
         * @since 0.0.1
         * @return string $admin_style_file CSS file name depending on RTL or LTR.
         */
        public static function admin_style_css()
        {
        }
        /**
         * Get onboarding style.
         *
         * @since 0.0.1
         * @return string $onboarding_style_file CSS file name depending on RTL or LTR.
         */
        public static function onboarding_style_css()
        {
        }
        /**
         * Get cookie policy page details (URL and title).
         *
         * @since 0.0.1
         * @return array<string, string> Associative array with 'url' and 'title' keys.
         */
        public static function cookie_policy_page_details(): array
        {
        }
    }
    /**
     * Sanitize
     *
     * @since 0.0.1
     */
    class Sanitize
    {
        /**
         * Sanitize text
         * if the value after sanitize_text is empty, return the default value
         *
         * @param string $value   Value to sanitize.
         *
         * @since 0.0.1
         * @return string
         */
        public static function text($value)
        {
        }
        /**
         * Sanitize textarea
         * if the value after sanitize_textarea is empty, return the default value
         *
         * @param string $value   Value to sanitize.
         *
         * @since 0.0.1
         * @return string
         */
        public static function textarea($value)
        {
        }
        /**
         * Sanitize a CSS stylesheet string before it is inlined.
         *
         * Blocklist-based. All neutralizing passes run inside a single stabilize
         * loop so that stripping one class of token (comment, escape, url(...))
         * cannot reveal another. The loop is required — CSS permits comments and
         * unicode escapes between any two chars of a keyword (e.g. u/**\/rl(,
         * \75rl(), so a single pass is always bypassable.
         *
         * @param string $value Stylesheet content.
         * @since 0.0.1
         * @return string
         */
        public static function stylesheet($value)
        {
        }
        /**
         * Sanitize bool values
         *
         * @param mixed $value   Value to sanitize.
         *
         * @since 0.0.1
         * @return bool
         */
        public static function boolean($value)
        {
        }
        /**
         * Sanitize int values
         *
         * @param mixed $value   Value to sanitize.
         *
         * @since 0.0.1
         * @return int
         */
        public static function integer($value)
        {
        }
        /**
         * Sanitize multi-dimension array.
         *
         * @param array<string, mixed>|array<int, string> $data_array Array what we need to sanitize.
         * @since  0.0.1
         * @return array<string, mixed>|array<int, string>
         */
        public static function array(array $data_array)
        {
        }
        /**
         * Sanitize Email address
         *
         * @since 0.0.1
         * @param string $email The email address to sanitize.
         * @return string The sanitized email address.
         */
        public static function email($email)
        {
        }
        /**
         * Sanitize settings
         *
         * @param array<string, mixed> $data   Data to sanitize.
         * @since 0.0.1
         * @return array<string, mixed>
         */
        public static function settings($data)
        {
        }
    }
    /**
     * Cache
     *
     * Handles file-based cache operations.
     *
     * @since 0.0.1
     */
    class Cache
    {
        /**
         * Initialize cache directory.
         *
         * @since 0.0.1
         * @return bool True on success, false on failure.
         */
        public static function init(): bool
        {
        }
        /**
         * Store data in cache file.
         *
         * @param string $filename Relative filename.
         * @param string $data     File content.
         * @since 0.0.1
         * @return bool True on success, false on failure.
         */
        public static function store_file(string $filename, string $data): bool
        {
        }
        /**
         * Get data from cache file.
         *
         * @param string $filename Relative filename.
         * @since 0.0.1
         * @return string|false File contents on success, false on failure.
         */
        public static function get_file(string $filename)
        {
        }
        /**
         * Delete cache file.
         *
         * @param string $filename Relative filename.
         * @since 0.0.1
         * @return bool True on success, false on failure.
         */
        public static function delete_file(string $filename): bool
        {
        }
        /**
         * Get absolute cache file path.
         *
         * @param string $filename Relative filename.
         * @since 0.0.1
         * @return string
         */
        public static function get_file_path(string $filename): string
        {
        }
        /**
         * Check if cache file exists.
         *
         * @param string $filename Relative filename.
         * @since 0.0.1
         * @return bool
         */
        public static function file_exists(string $filename): bool
        {
        }
        /**
         * Clear entire cache directory.
         *
         * @since 0.0.1
         * @return bool True on success, false on failure.
         */
        public static function clear_all(): bool
        {
        }
    }
    /**
     * Validate
     * This class contains functions to validate the given value.
     *
     * @since 1.0.0
     */
    class Validate
    {
        /**
         * This function checks if the given value is a string or not.
         * If it is a string, it returns the string, else it returns the default value.
         *
         * @param mixed  $value The value to check.
         * @param string $default Default value to return if the given value is not a string.
         * @since 0.0.1
         * @return string
         */
        public static function string($value, $default = '')
        {
        }
        /**
         * This function checks if the given value is empty or not.
         * If it is not empty, it returns the value, else it returns the default value.
         *
         * @param mixed  $value The value to check.
         * @param string $default Default value to return if the given value is not a string.
         * @since 0.0.1
         * @return string
         */
        public static function not_empty($value, $default = '')
        {
        }
        /**
         * This function checks if the given value is an array or not.
         * If it is an array, it returns the array, else it returns the default value.
         *
         * @param mixed                                                 $value The value to check.
         * @param array<string, mixed>|array<int, array<string, mixed>> $default Default value to return if the given value is not an array.
         * @since 0.0.1
         * @return array<string, mixed>|array<int, array<string, mixed>>
         */
        public static function array($value, $default = [])
        {
        }
        /**
         * This function checks if the given value is empty string or not.
         * It will only return false if the value is an empty string. Not for other falsy values like 0, [], etc.
         *
         * @param mixed $value The value to check.
         * @since 0.0.1
         * @return bool
         */
        public static function empty_string($value)
        {
        }
        /**
         * This function checks if the given value is null or not.
         *
         * @param mixed $value The value to check.
         * @since 0.0.1
         * @return bool
         */
        public static function is_null($value)
        {
        }
    }
    /**
     * Helper
     * This class will handle all helper functions.
     *
     * @since 1.0.0
     */
    class Helper
    {
        /**
         * Check if development mode is enabled.
         *
         * @since 0.0.1
         * @return bool True if development mode is enabled.
         */
        public static function is_development_mode()
        {
        }
        /**
         * Recursively decode HTML entities in arrays, objects or strings.
         *
         * @param mixed $value Array, object, string or other.
         * @return mixed Decoded value of the same type.
         */
        public static function decode_html_entities_recursive($value)
        {
        }
        /**
         * Check if crons are available and working.
         *
         * Returns 'wp_cron' when WP-Cron works normally,
         * 'server_cron' when DISABLE_WP_CRON is true (hosting panel / server-level cron),
         * or false when cron is genuinely broken.
         *
         * @since 0.0.1
         * @return string|false 'wp_cron', 'server_cron', or false.
         */
        public static function are_crons_available()
        {
        }
        /**
         * Get SureCookie Agent App API URL.
         *
         * Returns the base API URL, handling local development overrides.
         *
         * @since 0.0.1
         * @return string The Agent App API URL.
         */
        public static function get_agent_app_url(): string
        {
        }
        /**
         * Check if SureCookie Pro is active or not.
         *
         * @since 0.0.1
         * @return bool True if pro is active, false otherwise.
         */
        public static function is_pro_active()
        {
        }
        /**
         * Build a UTM-ready surecookie.com URL.
         *
         * `utm_source` is injected automatically by BSF_UTM_Analytics based on the recorded
         * plugin install referer; callers only need to supply `utm_medium` (and optionally
         * `utm_campaign`) in `$utm_args`.
         *
         * @since 1.0.0
         *
         * @param string                $trail    Path appended to SURECOOKIE_WEBSITE (e.g. 'pricing/'). Leading slash is stripped.
         * @param array<string, string> $utm_args Extra utm_* query arguments.
         * @return string Escaped URL.
         */
        public static function get_website_url(string $trail = '', array $utm_args = []): string
        {
        }
        /**
         * Build a UTM-tagged marketing link with fixed defaults for outbound CTAs.
         *
         * Enforces the plugin-wide attribution convention across all outbound
         * surecookie.com links: `utm_source=surecookie_plugin`,
         * `utm_medium=wordpress_plugin`, `utm_campaign=core_plugin`. Callers only
         * supply the path and an edge identifier for `utm_content`.
         *
         * Unlike {@see Helper::get_website_url()}, this does NOT route through
         * BSF_UTM_Analytics — we need a deterministic `utm_source` even when the
         * install referer is recorded, since marketing reports key off
         * `utm_source=surecookie_plugin`.
         *
         * Uses `esc_url_raw()` instead of `esc_url()`: values returned here are exposed
         * to JS via wp_localize_script and set as `href` attributes by React — which
         * doesn't HTML-decode, so `esc_url()`'s `&#038;` entities would break query
         * strings carrying multiple utm params.
         *
         * @since x.x.x
         *
         * @param string                $path        Path appended to SURECOOKIE_WEBSITE (e.g. 'docs/', 'contact/'). Empty for the homepage.
         * @param string                $utm_content Edge identifier, e.g. 'help_center', 'banner_branding'.
         * @param array<string, string> $extra       Overrides merged last (rarely needed).
         * @return string Sanitized URL with UTM query string.
         */
        public static function get_marketing_link(string $path, string $utm_content, array $extra = []): string
        {
        }
    }
    /**
     * Send JSON
     *
     * @since 0.0.1
     */
    class SendJson
    {
        /**
         * Sends the success JSON response.
         *
         * @param array<string, mixed>|array<int, string> $data array of data to be send.
         *
         * @since 0.0.1
         * @return void
         */
        public static function success($data = []): void
        {
        }
        /**
         * Sends the error JSON response.
         *
         * @param array<string, mixed>|array<int, string> $data        array of data to be send.
         * @param int|null                                $status_code Optional HTTP status code.
         *
         * @since 0.0.1
         * @return void
         */
        public static function error($data = [], $status_code = null): void
        {
        }
        /**
         * Sends the JSON response.
         * using WordPress function wp_send_json
         *
         * @param array<string, mixed>|array<int, string> $response    required data.
         * @param array<string, mixed>|array<int, string> $data        array of data to be send.
         * @param int|null                                 $status_code HTTP status code (default: 200).
         *
         * @since 0.0.1
         * @return void
         */
        public static function response($response, $data = [], $status_code = null): void
        {
        }
    }
}
namespace SureCookie\Inc\Modules {
    /**
     * Init class.
     *
     * @since 0.0.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Constructor.
         *
         * @since 0.0.1
         */
        public function __construct()
        {
        }
    }
}
namespace SureCookie\Inc\Modules\SiteScanner {
    /**
     * Init
     *
     * @since 0.0.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Register API controller for this module.
         *
         * @param array<string> $controllers Existing controllers.
         * @return array<string> Updated controllers.
         * @since 0.0.1
         */
        public function register_api_controller($controllers)
        {
        }
    }
    /**
     * Cron
     *
     * Handles site scanning triggers (user-initiated only).
     *
     * @since 0.0.1
     */
    class Cron
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Action hook name for site scanning.
         *
         * @since 0.0.1
         */
        public const START_SITE_SCANNING = 'surecookie_start_site_scanning';
        /**
         * Constructor
         *
         * @since 0.0.1
         * @return void
         */
        public function __construct()
        {
        }
        /**
         * Start site scanning process.
         *
         * Triggered manually from dashboard when user clicks scan button.
         * Uses SaaS API for actual cookie scanning.
         *
         * @since 0.0.1
         * @return void
         */
        public function start_site_scanning(): void
        {
        }
        /**
         * Get current scan status.
         *
         * @since 0.0.1
         * @return array<string, mixed> Scan status data.
         */
        public function get_scan_status(): array
        {
        }
        /**
         * Cancel the current scan.
         *
         * @since 0.0.1
         * @return bool True if cancelled, false if no scan was active.
         */
        public function cancel_scan(): bool
        {
        }
        /**
         * Get page URLs to scan based on user selection.
         *
         * @since 0.0.1
         * @return array<int, string> Array of page URLs.
         */
        public function get_pages_urls_to_scan(): array
        {
        }
    }
    /**
     * Utils
     *
     * @since 0.0.1
     */
    class Utils
    {
        /**
         * Get Site URL for Verification
         *
         * Gets the site URL to use for verification
         *
         * @since 0.0.1
         * @return string
         */
        public static function get_site_url(): string
        {
        }
        /**
         * Generate a unique site ID based on site URL.
         *
         * @since 0.0.1
         * @return string
         */
        public static function generate_site_id(): string
        {
        }
        /**
         * Get the current plan type for further processing.
         *
         * @since 0.0.1
         * @return string Plan type
         */
        public static function get_plan(): string
        {
        }
        /**
         * Get the maximum number of pages allowed for scanning per scan run.
         *
         * Resolution order (PR 4 — server-managed quotas):
         *   1. Live transient cache populated by the SaaS quota response (10-min TTL).
         *   2. Long-lived "last-known good" option (offline fallback when SaaS is unreachable).
         *   3. WordPress filter `surecookie_max_scan_pages` (default 5).
         *
         * The first two are written via {@see SaasClient::persist_quota()} on
         * every SaaS response that carries a `quota` payload.
         *
         * @since 0.0.1
         * @return int
         */
        public static function get_max_scan_pages(): int
        {
        }
    }
    /**
     * SaaS Client
     *
     * Handles API communication with the SureCookie SaaS server.
     *
     * @since 0.0.1
     */
    class SaasClient
    {
        use \SureCookie\Inc\Traits\GetInstance, \SureCookie\Inc\Traits\IpManager;
        /**
         * Option key for storing active scan data.
         */
        public const SCAN_OPTION_KEY = 'surecookie_active_scan';
        /**
         * Transient key for the live quota snapshot returned by SaaS.
         *
         * @since 0.0.1
         */
        public const QUOTA_TRANSIENT_KEY = 'surecookie_scan_quota';
        /**
         * Long-lived option holding the last successfully-fetched quota.
         * Used as the offline fallback so the plugin keeps working when SaaS is unreachable.
         *
         * @since 0.0.1
         */
        public const LAST_KNOWN_QUOTA_OPTION = 'surecookie_last_known_quota';
        /**
         * Transient TTL in seconds (10 minutes).
         *
         * @since 0.0.1
         */
        public const QUOTA_TRANSIENT_TTL = 600;
        /**
         * Cron hook name for polling scan status.
         */
        public const POLL_SCAN_HOOK = 'surecookie_poll_scan_status';
        /**
         * Polling interval in seconds.
         * Backend polling via WP Cron - 60 seconds to avoid WP_CRON_LOCK_TIMEOUT conflicts.
         * Frontend polling (TanStack Query) still runs every 6 seconds for real-time user feedback.
         */
        public const POLL_INTERVAL = 60;
        /**
         * Maximum polling attempts (30 minutes = 30 attempts at 60 second intervals).
         */
        public const MAX_POLL_ATTEMPTS = 30;
        /**
         * Constructor
         *
         * @since 0.0.1
         */
        public function __construct()
        {
        }
        /**
         * Add custom cron interval for polling.
         *
         * @param array<string, array<string, mixed>> $schedules Existing cron schedules.
         * @return array<string, array<string, mixed>>
         */
        public function add_cron_interval(array $schedules): array
        {
        }
        /**
         * Get the SaaS API base URL.
         *
         * @since 0.0.1
         * @return string
         */
        public function get_api_base_url(): string
        {
        }
        /**
         * Get the API key for authentication.
         *
         * Generates a domain-based hash to identify the site.
         * Blocks localhost sites from generating an API key.
         *
         * @since 0.0.1
         * @return string MD5 hash of base64-encoded domain, or empty string for localhost.
         */
        public function get_api_key(): string
        {
        }
        /**
         * Check if a scan is already in progress.
         *
         * @since 0.0.1
         * @return bool
         */
        public function is_scan_in_progress(): bool
        {
        }
        /**
         * Get the active scan data.
         *
         * @since 0.0.1
         * @return array<string, mixed>
         */
        public function get_active_scan(): array
        {
        }
        /**
         * Start a new scan.
         *
         * @param array<int, string> $pages Array of page URLs to scan.
         * @since 0.0.1
         * @return array{success: bool, message: string, group_id?: string}
         */
        public function start_scan(array $pages): array
        {
        }
        /**
         * Check the status of an active scan group.
         *
         * @param string $group_id The scan group ID to check.
         * @since 0.0.1
         * @return array{status: string, progress?: array<string, int>, error?: string, error_details?: array<int, array{url: string, error: string}>, estimated_remaining_seconds?: int}
         */
        public function check_scan_status(string $group_id): array
        {
        }
        /**
         * Get scan results for a group.
         *
         * Fetches the group data, then retrieves individual scan results
         * for each scan in the group to get complete cookie data.
         *
         * @param string $group_id The scan group ID to get results for.
         * @since 0.0.1
         * @return array{success: bool, data?: array<string, mixed>, message?: string}
         */
        public function get_scan_results(string $group_id): array
        {
        }
        /**
         * Poll scan status (cron callback).
         *
         * @since 0.0.1
         * @return void
         */
        public function poll_scan_status(): void
        {
        }
        /**
         * Cleanup active scan data.
         *
         * @since 0.0.1
         * @return void
         */
        public function cleanup_active_scan(): void
        {
        }
        /**
         * Fetch the current daily-quota snapshot from the SaaS.
         *
         * Hits GET /api/scan/quota — lightweight, no job dispatch. Used by the
         * scanner UI on mount + when the user clicks the "Refresh limits" CTA.
         *
         * Failure handling distinguishes two cases:
         *  - **Network error** (is_wp_error): genuine offline scenario. Falls back
         *    to the last-known cached quota so the scanner stays usable.
         *  - **HTTP error** (4xx/5xx with a body): the SaaS responded but said no.
         *    Most commonly this happens when authentication changed (e.g. user
         *    deactivated the Pro plugin → `X-License-Key` header is no longer
         *    sent → SaaS returns 401). In that case we **invalidate** the stale
         *    cache so the UI doesn't keep showing the previous tier's numbers.
         *
         * @since 0.0.1
         * @return array{success: bool, quota: array<string, mixed>, plan?: string, message?: string, error_code?: string}
         */
        public function get_quota(): array
        {
        }
        /**
         * Wipe the cached quota — both the short-lived transient and the
         * long-lived "last known good" option. Called when the SaaS responds
         * with an authoritative "no" (401/4xx) so the next read can't surface
         * stale plan-tier values.
         *
         * @since 0.0.1
         * @return void
         */
        public function invalidate_quota_cache(): void
        {
        }
        /**
         * Persist a quota snapshot to both the short-lived transient (10 min)
         * and the long-lived "last known good" option (used when SaaS is unreachable).
         *
         * Called whenever the SaaS returns a `quota` payload — by start_scan,
         * check_scan_status, or get_quota — so the cache stays warm during
         * normal scanner usage.
         *
         * @param array<string, mixed> $quota Quota snapshot from SaaS.
         * @since 0.0.1
         * @return void
         */
        public function persist_quota(array $quota): void
        {
        }
        /**
         * Read the current cached quota: transient first (live), then last-known
         * good (offline fallback). Returns an empty array if neither is set.
         *
         * @since 0.0.1
         * @return array<string, mixed>
         */
        public function get_cached_quota(): array
        {
        }
    }
    /**
     * Class Api
     *
     * @package SureCookie\Inc\Modules\SiteScanner
     * @since 0.0.1
     */
    class Api extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Route for initiating site-scanning (starts SaaS scan).
         */
        protected const INITIATE_SCAN = '/site-scanner/initiate';
        /**
         * Route for getting scan status.
         */
        protected const SCAN_STATUS = '/site-scanner/status';
        /**
         * Route for getting scan logs.
         */
        protected const GET_LOGS = '/site-scanner/get-logs';
        /**
         * Route for cancelling a scan.
         */
        protected const CANCEL_SCAN = '/site-scanner/cancel';
        /**
         * Route for fetching the daily scan quota.
         *
         * @since 0.0.1
         */
        protected const QUOTA = '/site-scanner/quota';
        /**
         * Register API routes.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Get current scan status.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request REST API request object.
         * @since 0.0.1
         * @return void
         */
        public function get_scan_status($request): void
        {
        }
        /**
         * Get scan progress logs.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request REST API request object.
         * @since 0.0.1
         * @return void
         */
        public function get_scan_progress_logs($request): void
        {
        }
        /**
         * Get the current daily scan quota.
         *
         * Cache-first: returns whatever is in the transient + last-known option.
         * When `?refresh=1` is passed, the cache is busted and the SaaS is hit
         * directly. The frontend uses this from the "Refresh limits" CTA so users
         * can re-check their balance immediately after buying an add-on.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request REST API request object.
         * @since 0.0.1
         * @return void
         */
        public function get_quota($request): void
        {
        }
        /**
         * Cancel the current scan.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request REST API request object.
         * @since 0.0.1
         * @return void
         */
        public function cancel_scan($request): void
        {
        }
        /**
         * Generate sitemap cache (cron-based).
         *
         * Uses SaaS API for cookie scanning.
         *
         * @param \WP_REST_Request<array<string, mixed>> $request REST API request object.
         * @since 0.0.1
         * @return void
         */
        public function start_scan($request): void
        {
        }
    }
}
namespace SureCookie\Inc\Modules\Auth {
    /**
     * Init class
     *
     * Handles initialization and WordPress hooks for authentication.
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Add admin localization variables.
         *
         * @since 0.0.2
         * @param array<string, mixed> $variables Localization variables.
         * @return array<string, mixed> Localization variables.
         */
        public function add_admin_localization_vars($variables)
        {
        }
        /**
         * Add onboarding localization variables.
         *
         * @since 0.0.2
         * @param array<string, mixed> $variables Localization variables.
         * @return array<string, mixed> Localization variables.
         */
        public function add_onboarding_localization_vars($variables)
        {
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
        public function add_auth_token_header($headers)
        {
        }
        /**
         * Register API controller for this module.
         *
         * @since 0.0.2
         * @param array<string> $controllers Existing controllers.
         * @return array<string> Updated controllers.
         */
        public function register_api_controller($controllers)
        {
        }
    }
    /**
     * Controller class
     *
     * Main controller class for authentication functionality.
     */
    class Controller
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Module settings key.
         *
         * @since 0.0.2
         */
        public const SETTINGS_KEY = 'surecookie_auth';
        /**
         * Encryption key.
         *
         * @since 0.0.2
         * @var string
         */
        public $key;
        /**
         * Get Auth URL.
         *
         * @since 0.0.2
         * @return string|WP_Error
         */
        public function get_auth_url()
        {
        }
        /**
         * Get Auth status.
         *
         * Checks if user is authenticated via stored credentials or via Pro license.
         *
         * @since 0.0.2
         * @return bool
         */
        public function get_auth_status()
        {
        }
        /**
         * Get authenticated user email.
         *
         * @since 0.0.2
         * @return string|null
         */
        public function get_auth_email()
        {
        }
        /**
         * Save Auth.
         *
         * Decrypts the access key using the stored transient key and random IV.
         * Expected input format: base64( iv + ciphertext )
         *
         * @since 0.0.2
         * @param string $data   Base64-encoded encrypted data.
         * @param string $method Encryption method. Default is AES-256-CBC.
         * @return bool|WP_Error
         */
        public function save_auth($data, $method = 'AES-256-CBC')
        {
        }
        /**
         * Clear Auth data.
         *
         * @since 0.0.2
         * @return bool
         */
        public function clear_auth()
        {
        }
    }
    /**
     * Class Api
     *
     * Handles authentication related REST API endpoints.
     */
    class Api extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Register API routes.
         *
         * @since 0.0.2
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Verify Auth
         *
         * @since 0.0.2
         * @param WP_REST_Request<array<string, mixed>> $request Request object.
         * @return void
         */
        public function verify_auth($request): void
        {
        }
        /**
         * Get Auth URL.
         *
         * @since 0.0.2
         * @param WP_REST_Request<array<string, mixed>> $request Request object.
         * @return void
         */
        public function get_auth_url($request): void
        {
        }
    }
}
namespace SureCookie\Inc\Modules\ScriptBlocking {
    /**
     * Scan_Scripts
     *
     * Hooks into the known_scripts filter to merge scan-detected resources.
     *
     * @since 0.0.0-alpha.2
     */
    class Scan_Scripts
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Merge scan-detected resources into the known scripts dataset.
         *
         * @param array<string, array<string, mixed>> $scripts Known scripts by category.
         * @since 0.0.0-alpha.2
         * @return array<string, array<string, mixed>> Merged scripts.
         */
        public function merge_scan_detected_resources(array $scripts): array
        {
        }
        /**
         * Clear the static cache (useful after scan results are updated).
         *
         * @since 0.0.0-alpha.2
         * @return void
         */
        public static function clear_cache(): void
        {
        }
        /**
         * Filter callback: skip blocking when the resource src matches an excluded domain.
         *
         * Hooked into surecookie_skip_script and surecookie_skip_iframe so the
         * per-resource "Block" toggle in the admin UI works for both scan-detected
         * AND known-scripts entries.
         *
         * @since 0.0.0-alpha.2
         * @param bool   $skip Whether the resource is already marked to skip.
         * @param string $src  The resource URL (script src or iframe src).
         * @return bool
         */
        public function should_skip_excluded_resource(bool $skip, string $src): bool
        {
        }
    }
    /**
     * Init
     *
     * @since 0.0.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
    }
    /**
     * Known_Scripts
     *
     * Manages the database of known third-party scripts that should be blocked.
     *
     * @since 0.0.1
     */
    class Known_Scripts
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Remote API URL for script data.
         */
        protected const REMOTE_FILE_PATH = 'dataset/blocking-scripts.json';
        /**
         * Transient key for cached data.
         */
        protected const CACHE_KEY = 'surecookie_known_scripts';
        /**
         * File cache path.
         */
        protected const CACHE_FILE = 'script-blocking/known-scripts.json';
        /**
         * Cache duration in seconds (24 hours).
         */
        protected const CACHE_DURATION = DAY_IN_SECONDS;
        /**
         * File cache duration in seconds (7 days).
         */
        protected const FILE_CACHE_DURATION = WEEK_IN_SECONDS;
        /**
         * Load scripts data from cache or remote API.
         *
         * @since 0.0.1
         * @return void
         */
        public function load_data(): void
        {
        }
        /**
         * Get all known scripts grouped by category.
         *
         * @since 0.0.1
         * @return array<string, array<string, mixed>>
         */
        public function get_all_scripts(): array
        {
        }
        /**
         * Get scripts for a specific category.
         *
         * @param string $category Category name (e.g., 'analytics', 'marketing').
         * @since 0.0.1
         * @return array<string, mixed>
         */
        public function get_scripts_for_category(string $category): array
        {
        }
        /**
         * Clear the cached scripts data.
         *
         * @since 0.0.1
         * @return void
         */
        public function clear_cache(): void
        {
        }
    }
    /**
     * Blocker
     *
     * Handles output buffering, script modification, and iframe placeholders.
     *
     * @since 0.0.1
     */
    class Blocker
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Capture the resolved template, process it, and return a blank template.
         *
         * @param string|null $template Resolved template path.
         * @since 0.0.1
         * @return string
         */
        public function intercept_template(?string $template): string
        {
        }
        /**
         * Process the output buffer.
         *
         * @param string $buffer HTML content.
         * @since 0.0.1
         * @return string Modified HTML.
         */
        public function process_buffer(string $buffer): string
        {
        }
    }
    /**
     * Utils
     *
     * @since 0.0.1
     */
    class Utils
    {
        /**
         * Check whether script and content blocking feature is enabled.
         *
         * @since 0.0.1
         * @return bool
         */
        public static function is_blocking_enabled(): bool
        {
        }
        /**
         * Check if blocking should be processed based on geo-location rules.
         *
         * @since 0.0.1
         * @return bool True if blocking should proceed, false to bypass.
         */
        public static function should_process_based_on_geo(): bool
        {
        }
    }
}
namespace SureCookie\Inc\Modules\CookiePolicy {
    /**
     * Init
     *
     * @since 0.0.0-alpha.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Register API controller for this module.
         *
         * @param array<string> $controllers Existing controllers.
         * @return array<string> Updated controllers.
         * @since 0.0.0-alpha.1
         */
        public function register_api_controller($controllers)
        {
        }
    }
    /**
     * Shortcode
     *
     * @since 0.0.0-alpha.1
     */
    class Shortcode
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Render the cookie policy content shortcode.
         *
         * @param array<string, mixed> $atts Shortcode attributes.
         * @return string Rendered HTML.
         * @since 0.0.0-alpha.1
         */
        public function render($atts): string
        {
        }
    }
    /**
     * Class Api
     *
     * @package SureCookie\Inc\Modules\CookiePolicy
     * @since 0.0.0-alpha.1
     */
    class Api extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Route for generating a cookie policy page.
         */
        protected const GENERATE_PAGE = '/cookie-policy/generate-page';
        /**
         * Register API routes.
         *
         * @since 0.0.0-alpha.1
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Generate a cookie policy page.
         *
         * Creates a published WordPress page containing the cookie policy shortcode.
         * If a valid published page already exists, returns its details instead.
         *
         * @param WP_REST_Request $request REST request object.
         * @return void
         * @since 0.0.0-alpha.1
         */
        public function generate_page(\WP_REST_Request $request): void
        {
        }
    }
}
namespace SureCookie\Inc\Modules\ConsentLogs {
    /**
     * Init
     *
     * @since 0.0.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
    }
    /**
     * Cron
     *
     * Handles consent log retention cleanup via WordPress cron.
     *
     * @since 0.0.1
     */
    class Cron
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Action hook name for consent log cleanup.
         *
         * @since 0.0.1
         */
        public const CLEANUP_CONSENT_LOGS = 'surecookie_cleanup_consent_logs';
        /**
         * Constructor
         *
         * @since 0.0.1
         * @return void
         */
        public function __construct()
        {
        }
        /**
         * Schedule the cleanup cron event if not already scheduled.
         *
         * @since 0.0.1
         * @return void
         */
        public function schedule_cleanup(): void
        {
        }
        /**
         * Unschedule the cleanup cron event.
         *
         * @since 0.0.1
         * @return void
         */
        public function unschedule_cleanup(): void
        {
        }
        /**
         * Handle settings change to reschedule cron if needed.
         *
         * @param mixed $old_value Old settings value.
         * @param mixed $new_value New settings value.
         * @since 0.0.1
         * @return void
         */
        public function maybe_reschedule_on_settings_change($old_value, $new_value): void
        {
        }
        /**
         * Clean up consent logs older than the retention period.
         *
         * @since 0.0.1
         * @return void
         */
        public function cleanup_old_logs(): void
        {
        }
        /**
         * Get retention days from setting value.
         *
         * @param string $retention The retention setting value.
         * @since 0.0.1
         * @return int|null Days or null if 'never'.
         */
        public static function get_retention_days(string $retention): ?int
        {
        }
    }
}
namespace SureCookie\Inc\Modules\GoogleConsentMode {
    /**
     * Consent_Handler class.
     *
     * Outputs default consent script and handles consent state management.
     *
     * @since 0.0.0-alpha.1
     */
    class Consent_Handler
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Start output buffering to inject consent script.
         *
         * @return void
         * @since 0.0.0-alpha.1
         */
        public function start_output_buffer(): void
        {
        }
        /**
         * Inject consent script into HTML buffer.
         *
         * @param string $buffer HTML buffer.
         * @return string Modified HTML buffer with consent script.
         * @since 0.0.0-alpha.1
         */
        public function inject_consent_script($buffer): string
        {
        }
        /**
         * Show admin notice about Google Site Kit conflict.
         *
         * @return void
         * @since 0.0.0-alpha.1
         */
        public function show_site_kit_conflict_notice(): void
        {
        }
    }
    /**
     * Init class.
     *
     * Initializes the Google Consent Mode module.
     *
     * @since 0.0.0-alpha.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
    }
    /**
     * Actions class.
     *
     * @since 0.0.0-alpha.1
     */
    class Actions
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Constructor.
         *
         * @since 0.0.0-alpha.1
         */
        public function __construct()
        {
        }
        /**
         * Add Google Consent Mode settings to plugin settings dataset.
         *
         * @param array<string, mixed> $settings The current settings dataset.
         * @return array<string, mixed>
         * @since 0.0.0-alpha.1
         */
        public function add_gcm_settings_to_dataset($settings)
        {
        }
        /**
         * Add Google Consent Mode settings to frontend options.
         *
         * @param array<string> $frontend_keys The current frontend setting keys.
         * @return array<string>
         * @since 0.0.0-alpha.1
         */
        public function add_gcm_frontend_options($frontend_keys)
        {
        }
        /**
         * Snapshot current GCM settings before save for change detection.
         *
         * @param array<string, mixed> $data The raw settings data before processing.
         * @return void
         * @since 0.0.0-alpha.2
         */
        public function snapshot_gcm_settings($data): void
        {
        }
        /**
         * Clear the Google service detection cache when GCM settings actually change.
         *
         * Compares new values against the pre-save snapshot to avoid unnecessary cache clears.
         *
         * @param array<string, mixed> $settings The saved settings data.
         * @return void
         * @since 0.0.0-alpha.2
         */
        public function clear_gcm_service_cache($settings): void
        {
        }
        /**
         * Clear service detection cache when scanner results are updated.
         *
         * Called when Playwright scanner completes and stores new results.
         *
         * @return void
         * @since 0.0.0-alpha.1
         */
        public function on_scanner_results_updated(): void
        {
        }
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
    class Whitelist_Handler
    {
        use \SureCookie\Inc\Traits\GetInstance;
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
        public function maybe_whitelist_script($skip, $src, $name, $category)
        {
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
        public function maybe_whitelist_iframe($skip, $src, $name, $category)
        {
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
         * @since x.x.x
         */
        public function maybe_whitelist_embed($skip, $src, $name, $category)
        {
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
         * @since x.x.x
         */
        public function maybe_whitelist_object($skip, $data, $name, $category)
        {
        }
    }
    /**
     * Service_Detector class.
     *
     * Detects Google services on the site using multiple methods with transient caching.
     * Detection order:
     * 1. Playwright scanner results (most accurate - detects hardcoded, injected, etc.)
     * 2. WordPress enqueued scripts ($wp_scripts registry)
     * 3. Inline gtag() calls in page source
     *
     * @since 0.0.0-alpha.1
     */
    class Service_Detector
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Check if site has Google services.
         *
         * Uses multiple detection methods with caching.
         * Returns cached result if available, otherwise detects and caches.
         *
         * @return bool True if Google services detected, false otherwise.
         * @since 0.0.0-alpha.1
         */
        public function has_google_services()
        {
        }
        /**
         * Clear cached detection results.
         *
         * Call this when settings change or scanner results update.
         *
         * @return bool True if cache cleared successfully.
         * @since 0.0.0-alpha.1
         */
        public function clear_cache()
        {
        }
    }
}
namespace SureCookie\Inc\Modules\Nudges {
    /**
     * The Utils class.
     *
     * @package SureCookie\Inc\Modules\Nudges
     * @since 0.0.1
     */
    class Utils
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Get Pro Nudges.
         *
         * @return array<string, array<string, mixed>>
         */
        public function get_nudges()
        {
        }
    }
    /**
     * Class Api
     *
     * @package SureCookie\Inc\Modules\Nudges
     * @since 0.0.1
     */
    class Api extends \SureCookie\Inc\API\Base
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Register API routes.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_routes(): void
        {
        }
        /**
         * Disable a pro nudge (persist the disabled type with count and next display time).
         *
         * @param WP_REST_Request<array<string, mixed>> $request The request object.
         * @return void
         */
        public function disable_nudge($request): void
        {
        }
    }
}
namespace SureCookie\Inc\Modules\ReConsent {
    /**
     * Init
     *
     * @since 0.0.1
     */
    class Init
    {
        use \SureCookie\Inc\Traits\GetInstance;
    }
    /**
     * Shortcode
     *
     * @since 0.0.1
     */
    class Shortcode
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Render the re-consent button shortcode.
         *
         * @param array<string, mixed> $atts Shortcode attributes.
         * @return string Rendered HTML.
         * @since 0.0.1
         */
        public function render($atts): string
        {
        }
    }
    /**
     * Menu
     *
     * @since 0.0.1
     */
    class Menu
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Virtual menu item ID to avoid collision with real menu items.
         * Uses PHP_INT_MIN to minimise chance of conflict with other plugins.
         */
        public const VIRTUAL_ITEM_ID = PHP_INT_MIN;
        /**
         * Inject a virtual menu item into the configured nav menu.
         *
         * @param array<int, \WP_Post|\stdClass> $items Array of menu item objects.
         * @param \WP_Term                       $menu  The menu object.
         * @param array<string, mixed>           $args  Array of wp_get_nav_menu_items() arguments.
         * @return array<int, \WP_Post|\stdClass> Modified menu items.
         * @since 0.0.1
         */
        public function add_virtual_menu_item(array $items, $menu, array $args): array
        {
        }
        /**
         * Modify link attributes for the re-consent menu item.
         *
         * @param array<string, string> $atts      The HTML attributes applied to the menu item's anchor element.
         * @param \WP_Post              $menu_item The current menu item object (decorated by wp_setup_nav_menu_item).
         * @param \stdClass             $args      An object of wp_nav_menu() arguments.
         * @param int                   $depth     Depth of menu item.
         * @return array<string, string> Modified attributes.
         * @since 0.0.1
         */
        public function modify_link_attributes(array $atts, $menu_item, $args, $depth): array
        {
        }
    }
}
namespace SureCookie\Inc\Services {
    /**
     * Class CookieCategoryService
     *
     * Handles cookie category CRUD operations.
     * Returns associative arrays (not JSON responses) so callers
     * can adapt the output to their transport layer.
     *
     * @since 0.0.0-alpha.1
     */
    class CookieCategoryService
    {
        /**
         * Get all cookie categories.
         *
         * @return array{success: bool, message: string, categories: array<string, mixed>, count: int}
         * @since 0.0.0-alpha.1
         */
        public function get_categories(): array
        {
        }
        /**
         * Create a new cookie category.
         *
         * @param array<string, mixed> $data Category data with keys: name (required), description, required.
         * @return array{success: bool, message: string, category?: array<string, mixed>}
         * @since 0.0.0-alpha.1
         */
        public function create_category(array $data): array
        {
        }
        /**
         * Update an existing cookie category.
         *
         * Protects default category "required" status from being changed.
         *
         * @param string               $category_id The category ID to update.
         * @param array<string, mixed> $data        Fields to update (name, description, required).
         * @return array{success: bool, message: string, category?: array<string, mixed>}
         * @since 0.0.0-alpha.1
         */
        public function update_category(string $category_id, array $data): array
        {
        }
        /**
         * Delete a cookie category.
         *
         * Default categories cannot be deleted. When a category has associated
         * custom cookies, they are either transferred to "uncategorized" or deleted
         * based on the $keep_cookies flag.
         *
         * @param string $category_id  The category ID to delete.
         * @param bool   $keep_cookies Whether to transfer cookies to "uncategorized" (true) or delete them (false).
         * @return array{success: bool, message: string, cookies_moved?: int, cookies_deleted?: int}
         * @since 0.0.0-alpha.1
         */
        public function delete_category(string $category_id, bool $keep_cookies = false): array
        {
        }
    }
    /**
     * Class CookieService
     *
     * Handles custom cookie CRUD and scanned cookie operations.
     * Returns associative arrays (not JSON responses) so callers
     * can adapt the output to their transport layer.
     *
     * @since 0.0.0-alpha.1
     */
    class CookieService
    {
        /**
         * Get scanned cookies organized by category.
         *
         * Merges scanner-detected cookies with user-defined custom cookies,
         * grouped under their assigned cookie categories.
         *
         * @return array{success: bool, message: string, cookies?: array<int, array<string, mixed>>, scanning_details?: array<string, mixed>}
         * @since 0.0.0-alpha.1
         */
        public function get_scanned_cookies(): array
        {
        }
        /**
         * Get all custom cookies.
         *
         * @return array{success: bool, message: string, cookies: array<string, mixed>, count: int}
         * @since 0.0.0-alpha.1
         */
        public function get_custom_cookies(): array
        {
        }
        /**
         * Create a new custom cookie.
         *
         * @param array<string, mixed> $data Cookie data with keys: name (required), category (required),
         *                                   description, duration, provider, purpose, domain, type.
         * @return array{success: bool, message: string, cookie?: array<string, mixed>}
         * @since 0.0.0-alpha.1
         */
        public function create_custom_cookie(array $data): array
        {
        }
        /**
         * Update an existing custom cookie.
         *
         * @param string               $cookie_id The cookie ID to update.
         * @param array<string, mixed> $data      Fields to update (name, category, description, duration, provider, purpose, domain).
         * @return array{success: bool, message: string, cookie?: array<string, mixed>}
         * @since 0.0.0-alpha.1
         */
        public function update_custom_cookie(string $cookie_id, array $data): array
        {
        }
        /**
         * Delete a custom cookie.
         *
         * @param string $cookie_id The cookie ID to delete.
         * @return array{success: bool, message: string}
         * @since 0.0.0-alpha.1
         */
        public function delete_custom_cookie(string $cookie_id): array
        {
        }
        /**
         * Move a scanned cookie from one category to another.
         *
         * @param string $cookie_name      The name of the cookie to move.
         * @param string $current_category  The source category ID.
         * @param string $new_category      The target category ID.
         * @return array{success: bool, message: string, cookie_name?: string, old_category?: string, new_category?: string}
         * @since 0.0.0-alpha.1
         */
        public function update_scanned_cookie_category(string $cookie_name, string $current_category, string $new_category): array
        {
        }
    }
}
namespace SureCookie\Core {
    /**
     * Update Compatibility
     *
     * @package SureCookie
     */
    class Maintenance
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         *  Constructor
         */
        public function __construct()
        {
        }
        /**
         * Init
         *
         * @since 0.0.1
         * @return void
         */
        public static function init(): void
        {
        }
        /**
         * Manage backward compatibility.
         *
         * @since 0.0.1
         * @return void
         */
        public static function manage_backward(): void
        {
        }
    }
    /**
     * Frontend handler for SureCookie plugin.
     *
     * This class handles the registration and rendering of the admin menu.
     *
     * @since 0.0.1
     */
    class Frontend
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Constructor.
         *
         * @since 0.0.1
         */
        public function __construct()
        {
        }
        /**
         * Add public root div to footer.
         *
         * @since 0.0.1
         * @return void
         */
        public function add_public_root(): void
        {
        }
        /**
         * Enqueue public assets.
         *
         * @since 0.0.1
         * @return void
         */
        public function enqueue_public_assets(): void
        {
        }
    }
}
namespace SureCookie\Admin {
    /**
     * Rating Notice.
     *
     * Displays a review-request notice via the BSF_Admin_Notices library once the
     * first successful cookie scan has completed. Mirrors the SureForms pattern
     * for voice/tone consistency across the Brainstorm Force suite.
     *
     * @since 1.0.0
     */
    class Rating_Notice
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Constructor.
         *
         * @since 1.0.0
         */
        public function __construct()
        {
        }
        /**
         * Register the rating notice with BSF_Admin_Notices when the milestone is met.
         *
         * Short-circuits (in order) when:
         *  - the current user lacks {@see SURECOOKIE_CAPABILITY},
         *  - the `surecookie_show_rating_notice` filter returns false,
         *  - the first-successful-scan flag hasn't been set yet.
         *
         * @since 1.0.0
         * @return void
         */
        public function display_notice(): void
        {
        }
    }
    /**
     * Menu handler for SureCookie plugin.
     *
     * This class handles the registration and rendering of the admin menu.
     *
     * @since 0.0.1
     */
    class Menu
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Constructor.
         *
         * @since 0.0.1
         */
        public function __construct()
        {
        }
        /**
         * Register the admin menu.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_admin_menu(): void
        {
        }
        /**
         * Render the admin page.
         *
         * @since 0.0.1
         * @return void
         */
        public function render_admin_page(): void
        {
        }
        /**
         * Enqueue admin assets.
         *
         * @since 0.0.1
         * @param string $hook The current admin page.
         * @return void
         */
        public function enqueue_admin_assets($hook): void
        {
        }
        /**
         * Print styles and a click handler that open the Upgrade submenu in a new tab.
         *
         * Runs on every admin page because the submenu appears in the sidebar site-wide.
         * The CSS/JS selectors are scoped to `#toplevel_page_surecookie` so there is no
         * side effect on other admin screens.
         *
         * @since 1.0.0
         * @return void
         */
        public function print_upgrade_submenu_assets(): void
        {
        }
        /**
         * Add action links to the plugin list page.
         *
         * @since 0.0.1
         * @param array<string, string> $links Existing action links.
         * @return array<string, string> Modified action links.
         */
        public function plugin_action_links($links): array
        {
        }
    }
    /**
     * Onboarding page for SureCookie plugin.
     *
     * This file renders the onboarding page content.
     *
     * @since 0.0.1
     */
    class Onboarding
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Constructor.
         */
        public function __construct()
        {
        }
        /**
         * Setup initializer.
         *
         * @since 0.0.1
         * @return void
         */
        public function setup(): void
        {
        }
        /**
         * Register the onboarding page.
         *
         * @since 0.0.1
         * @return void
         */
        public function register_onboarding_page(): void
        {
        }
        /**
         * Render the hidden settings page.
         *
         * @since 0.0.1
         * @return void
         */
        public function render_hidden_settings_page(): void
        {
        }
        /**
         * Enqueue onboarding assets.
         *
         * @since 0.0.1
         * @param string $hook The current admin page.
         * @return void
         */
        public function enqueue_onboarding_assets($hook): void
        {
        }
    }
    /**
     * Handles promotional products list and status helpers.
     */
    class Product_Promotion
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Retrieve promotional plugins data with live status.
         *
         * @since 0.0.1
         *
         * @return array<string, array<string, mixed>>
         */
        public function get_promotional_plugins(): array
        {
        }
        /**
         * Get plugin status.
         *
         * @param string $plugin_path Plugin path.
         * @since 0.0.1
         *
         * @return string "not-installed"|"active"|"inactive"
         */
        public function get_plugin_status(string $plugin_path): string
        {
        }
        /**
         * Filtered promotional plugins list (filter out active plugins).
         *
         * @since 0.0.1
         * @return array<string, array<string, mixed>>
         */
        public function get_promotional_plugins_filtered(): array
        {
        }
    }
    /**
     * Analytics class.
     *
     * Handles BSF Analytics integration: event tracking, stats payload, and KPI collection.
     *
     * @since 0.0.1-beta.1
     */
    class Analytics
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Constructor.
         *
         * @since 0.0.1-beta.1
         */
        public function __construct()
        {
        }
        // ============================================
        // Event Tracker
        // ============================================
        /**
         * Get shared event tracker instance.
         *
         * @since 0.0.1-beta.1
         * @return \BSF_Analytics_Events|null
         */
        public static function events()
        {
        }
        // ============================================
        // Stats Payload
        // ============================================
        /**
         * Add SureCookie analytics data to the BSF core stats payload.
         *
         * @param array<string, mixed> $stats_data Existing stats data.
         * @return array<string, mixed> Modified stats data.
         * @since 0.0.1-beta.1
         */
        public function add_analytics_data($stats_data)
        {
        }
    }
    /**
     * Admin Sync
     *
     * @since 0.0.1
     */
    class Sync
    {
        use \SureCookie\Inc\Traits\GetInstance;
        /**
         * Constructor - Hook into SaaS API results.
         *
         * @since 0.0.1
         * @return void
         */
        public function __construct()
        {
        }
        /**
         * Process results from SaaS API scan.
         *
         * Stores cookies directly from the SaaS API response, grouped by category.
         *
         * @param array<string, mixed> $data The scan results from SaaS API.
         * @since 0.0.1
         * @return void
         */
        public function process_saas_results(array $data): void
        {
        }
    }
}
namespace {
    \define('NPS_SURVEY_FILE', __FILE__);
    \define('NPS_SURVEY_BASE', \plugin_basename(\NPS_SURVEY_FILE));
    \define('NPS_SURVEY_DIR', \plugin_dir_path(\NPS_SURVEY_FILE));
    \define('NPS_SURVEY_URL', \plugins_url('/', \NPS_SURVEY_FILE));
    \define('NPS_SURVEY_VER', '1.0.21');
    \define('NPS_SURVEY_SCRIPT_LOADED', \true);
    /**
     * Define the plugin constants.
     */
    \define('SURECOOKIE_FILE', __FILE__);
    \define('SURECOOKIE_BASE', \plugin_basename(\SURECOOKIE_FILE));
    \define('SURECOOKIE_DIR', \plugin_dir_path(\SURECOOKIE_FILE));
    \define('SURECOOKIE_URL', \plugins_url('/', \SURECOOKIE_FILE));
    \define('SURECOOKIE_VERSION', '1.0.0');
    /**
     * Define the necessary core constants.
     */
    \define('SURECOOKIE_PREFIX', 'surecookie');
    \define('SURECOOKIE_CAPABILITY', 'manage_options');
    \define('SURECOOKIE_CONSENT_LOG_DB', 'surecookie_consent_log');
    \define('SURECOOKIE_SETTINGS_OPTION', 'surecookie_settings');
    \define('SURECOOKIE_ONBOARDING_OPTION', 'surecookie_onboarding_user_details');
    \define('SURECOOKIE_ONBOARDING_COMPLETED_OPTION', 'surecookie_onboarding_completed');
    \define('SURECOOKIE_SCANNED_DETAILS_OPTION', 'surecookie_scanned_details');
    \define('SURECOOKIE_SCANNED_COOKIES_OPTION', 'surecookie_scanned_cookies');
    \define('SURECOOKIE_SCANNED_LOGS_OPTION', 'surecookie_scanned_logs');
    \define('SURECOOKIE_SCANNED_RESOURCES_OPTION', 'surecookie_scanned_resources');
    \define('SURECOOKIE_FIRST_SUCCESSFUL_SCAN_OPTION', 'surecookie_first_successful_scan');
    \define('SURECOOKIE_BILLING_PORTAL', 'https://my.surecookie.com/');
    \define('SURECOOKIE_WEBSITE', 'https://surecookie.com/');
    /**
     * Pro nudges option key.
     */
    \define('SURECOOKIE_NUDGES', 'surecookie_nudges');
    /**
     * Check if the user has opted in to data deletion.
     *
     * @return bool
     */
    function surecookie_should_delete_data()
    {
    }
    /*
     * Note: The deletion check is performed per-site (not globally) so that
     * in multisite each sub-site's own preference is respected.
     * See surecookie_should_delete_data() usage below.
     */
    /**
     * All known option keys created by SureCookie.
     *
     * Sync with: SURECOOKIE_* constants in surecookie.php + runtime option keys.
     *
     * @return array<string>
     */
    function surecookie_get_option_keys()
    {
    }
    /**
     * Delete all plugin options for the current site.
     *
     * @return void
     */
    function surecookie_delete_options(): void
    {
    }
    /**
     * Delete all plugin transients for the current site.
     *
     * @return void
     */
    function surecookie_delete_transients(): void
    {
    }
    /**
     * Unschedule all plugin cron events for the current site.
     *
     * @return void
     */
    function surecookie_unschedule_crons(): void
    {
    }
    /**
     * Drop the consent log table for the current site.
     *
     * @return void
     */
    function surecookie_drop_tables(): void
    {
    }
    /**
     * Delete the file cache directory (wp-content/uploads/surecookie/).
     *
     * @return void
     */
    function surecookie_delete_cache_files(): void
    {
    }
    /**
     * Run all cleanup for a single site.
     *
     * @return void
     */
    function surecookie_uninstall_site(): void
    {
    }
}
