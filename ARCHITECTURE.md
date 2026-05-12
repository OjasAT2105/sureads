# SureCookie Plugin - Architecture Documentation.

> **Version:** 0.0.1
> **Last Updated:** February 2026
> **Maintainer:** BSF Organization

---

## Table of Contents

1. [Overview](#overview)
2. [Directory Structure](#directory-structure)
3. [Plugin Entry Points](#plugin-entry-points)
4. [Module System](#module-system)
5. [Admin Dashboard (Force-UI)](#admin-dashboard-force-ui)
6. [REST API Layer](#rest-api-layer)
7. [Database Layer](#database-layer)
8. [Frontend Architecture](#frontend-architecture)
9. [Coding Standards](#coding-standards)
10. [Development Guidelines](#development-guidelines)
11. [Security Practices](#security-practices)
12. [Performance Considerations](#performance-considerations)

---

## Overview

SureCookie is a WordPress cookie consent management plugin built with a modern hybrid PHP/React architecture. It provides:

- Cookie consent banner with customizable UI
- Automatic cookie scanning via SaaS API
- Script blocking until user consent
- Consent logging with GDPR compliance
- Geo-targeting for region-specific rules
- Admin dashboard built with Force-UI components

### Key Principles

- **Modularity:** New features are added as self-contained modules
- **Security First:** All inputs sanitized, outputs escaped, permissions verified
- **Performance:** Optimized loading, caching, and minimal frontend footprint
- **WordPress Standards:** Full WPCS compliance throughout

---

## Directory Structure

```
surecookie/
├── admin/                          # Admin-specific PHP classes
│   ├── menu.php                   # Admin menu and dashboard setup
│   ├── onboarding.php             # Onboarding wizard UI
│   ├── sync.php                   # SaaS API results processor
│   └── product-promotion.php      # Plugin promotions management
│
├── core/                          # Core plugin lifecycle
│   ├── frontend.php               # Frontend assets enqueuing
│   └── maintenance.php            # Version updates & backward compatibility
│
├── inc/                           # Internal modules (main plugin logic)
│   ├── api/                       # REST API controllers
│   │   ├── init.php              # API route registration
│   │   ├── base.php              # Base REST controller
│   │   ├── settings.php          # Settings endpoints
│   │   ├── cookies.php           # Cookie management endpoints
│   │   ├── consent-logs.php      # Consent tracking endpoints
│   │   ├── cookie-categories.php # Category management
│   │   ├── plugin.php            # Plugin info endpoints
│   │   ├── onboarding.php        # Onboarding endpoints
│   │   ├── geolocation.php       # Geo-targeting endpoints
│   │   └── scan-history.php      # Scan history endpoints
│   │
│   ├── database/                 # Database abstraction layer
│   │   ├── init.php              # DB table factory
│   │   ├── base.php              # Base table class
│   │   └── consent-log.php       # Consent logs table
│   │
│   ├── modules/                  # ⭐ FEATURE MODULES (add new features here)
│   │   ├── site-scanner/         # Cookie scanning engine
│   │   ├── script-blocking/      # Script/content blocker
│   │   └── nudges/               # Pro upsell nudges
│   │
│   ├── functions/                # Utility functions
│   │   ├── get.php               # Data retrieval helpers
│   │   ├── settings.php          # Settings management
│   │   ├── update.php            # Database updates
│   │   ├── helper.php            # General utilities
│   │   ├── validate.php          # Data validation
│   │   ├── sanitize.php          # Input sanitization
│   │   └── send-json.php         # JSON response handling
│   │
│   ├── traits/                   # Reusable traits
│   │   ├── get-instance.php      # Singleton pattern
│   │   └── ip-manager.php        # IP handling
│   │
│   ├── utils/                    # Utilities
│   │   ├── localize-data.php     # Script localization
│   │   ├── options.php           # Settings schema
│   │   └── logger.php            # Debug logging
│   │
│   └── lib/                      # Third-party libraries
│       └── astra-notices/        # Admin notices library
│
├── src/                          # React/JSX frontend source
│   ├── admin/                    # Admin dashboard app
│   ├── public/                   # Frontend banner app
│   ├── onboarding/               # Setup wizard app
│   ├── components/               # Shared React components
│   ├── shared/                   # Shared utilities & hooks
│   ├── contexts/                 # React context providers
│   └── utils/                    # Frontend utilities
│
├── build/                        # Compiled JavaScript/CSS
├── assets/                       # Static assets (images, fonts)
├── languages/                    # Translation files
├── tests/                        # Test files
│
├── surecookie.php                # Main plugin file
├── loader.php                    # Plugin bootstrap loader
└── uninstall.php                 # Uninstall cleanup
```

---

## Plugin Entry Points

### Main Entry (`surecookie.php`)

Defines plugin header, constants, and loads the bootstrap:

```php
// Key Constants
SURECOOKIE_FILE              // Main plugin file path
SURECOOKIE_DIR               // Plugin directory path
SURECOOKIE_URL               // Plugin URL
SURECOOKIE_VERSION           // Current version
SURECOOKIE_PREFIX            // Admin page slug
SURECOOKIE_CAPABILITY        // Required capability (manage_options)
```

### Bootstrap Loader (`loader.php`)

The `SureCookie_Loader` class handles:

1. **Autoloading:** Custom PSR-4 style class loading
2. **Initialization:** Loads all core components on `wp_loaded_plugins`
3. **Activation/Deactivation:** Database setup and cleanup
4. **Text Domain:** Internationalization support

**Initialization Flow:**
```
surecookie.php → Loader instantiated → wp_loaded_plugins hook →
load_plugin() → Initialize: Database, Admin, Frontend, API, Modules
```

---

## Module System

> **IMPORTANT:** All new features should be added as modules under `inc/modules/`

### Module Structure

Each module follows this pattern:

```
inc/modules/your-feature/
├── init.php          # Module initialization (required)
├── api.php           # REST endpoints (if needed)
├── utils.php         # Helper functions
└── [other files]     # Feature-specific files
```

### Creating a New Module

1. Create folder: `inc/modules/your-feature/`

2. Create `init.php` with initialization class:

```php
<?php
namespace SureCookie\Inc\Modules\YourFeature;

use SureCookie\Inc\Traits\GetInstance;

class Init {
    use GetInstance;

    public function __construct() {
        // Register hooks and filters
        add_action( 'init', [ $this, 'setup' ] );

        // Register API if needed
        add_filter( 'surecookie_rest_api_classes', [ $this, 'register_api' ] );
    }

    public function setup() {
        // Module setup logic
    }

    public function register_api( $classes ) {
        $classes[] = API::class;
        return $classes;
    }
}
```

3. Initialize in `loader.php`:

```php
// In load_plugin() method
\SureCookie\Inc\Modules\YourFeature\Init::get_instance();
```

### Existing Modules

| Module | Purpose | Key Files |
|--------|---------|-----------|
| `site-scanner` | Cookie detection via SaaS API | `saas-client.php`, `cron.php` |
| `script-blocking` | Block scripts until consent | `blocker.php`, `known-scripts.php` |
| `google-consent-mode` | Google Consent Mode v2 integration | `init.php`, `consent-handler.php`, `service-detector.php` |
| `nudges` | Pro version upsells | `api.php`, `utils.php` |

### Google Consent Mode Module (Detailed)

> **Added in v0.0.2** - Mandatory for EU/EEA Google services since March 2024

The `google-consent-mode` module communicates user consent preferences to Google services (Analytics, Ads, Tag Manager) via the Google Consent Mode API.

#### Architecture

```
inc/modules/google-consent-mode/
├── init.php              # Module initialization (singleton)
├── consent-handler.php   # Core logic: script generation and output
└── service-detector.php  # Google service detection with transient caching
```

#### Key Classes

**`Init`** - Module bootstrap
- Only initializes when `gcm_enabled` setting is true
- Instantiates `Service_Detector` and `Consent_Handler`
- Fires `surecookie_google_consent_mode_initialized` action for extensibility

**`Consent_Handler`** - Core consent logic
- **Output Buffering:** Hooks `template_redirect` to inject script via `ob_start()` and regex
- **Script Injection:** Injects immediately after `<head>` tag (guarantees execution before GTM)
- **Cookie Parsing:** Reads `surecookie_user_consent` cookie with security validation
- **GPC Support:** Detects `HTTP_SEC_GPC` header for CCPA compliance
- **Conflict Detection:** Checks for Google Site Kit's Consent Mode to prevent duplicates
- **Security:** Sanitizes cookie input, validates JSON structure, uses `JSON_HEX_*` flags for XSS prevention

**`Service_Detector`** - Performance optimization
- Detects Google services (GTM, GA, Ads) in enqueued scripts
- Caches detection result in transient for 24 hours
- Only outputs consent script if Google services detected
- Provides `clear_cache()` method for manual cache invalidation

#### Consent Flow

```
1. Page load → template_redirect hook
   ↓
2. start_output_buffer() → ob_start()
   ↓
3. WordPress renders page
   ↓
4. inject_consent_script() callback
   ├─ Check: gcm_enabled setting
   ├─ Check: No Google Site Kit conflict
   ├─ Check: Google services detected
   ├─ Parse: surecookie_user_consent cookie
   ├─ Detect: GPC signal (if present)
   ├─ Map: SureCookie categories → Google parameters
   └─ Inject: <script> immediately after <head>
   ↓
5. Google scripts load (GTM, GA, Ads)
   ↓
6. Scripts receive default consent state
   ↓
7. User accepts/declines cookies
   ↓
8. consentManager.updateGoogleConsent() → gtag('consent', 'update', {...})
   ↓
9. Google services receive updated consent
```

#### Category Mapping

SureCookie's 4 categories map to Google's 6 consent parameters:

| SureCookie Category | Google Consent Parameters | Default |
|---------------------|---------------------------|---------|
| `essential` | `security_storage` | Always `"granted"` |
| `functional` | `functionality_storage` | `"denied"` |
| `analytics` | `analytics_storage` | `"denied"` |
| `marketing` | `ad_storage`, `ad_user_data`, `ad_personalization` | `"denied"` |

#### Settings Schema

Defined in `inc/modules/google-consent-mode/actions.php`:

```php
'gcm_enabled' => [
  'type' => 'bool',
  'default' => false  // Opt-in by default
],
'gcm_wait_for_update' => [
  'type' => 'int',
  'default' => 500,
  'validation' => 'min(0, max(2000))'  // 0-2000ms range
],
```

**Notes on removed settings:**
- `gcm_ads_data_redaction`: Now hardcoded to `true` (always enabled for privacy)
- `gcm_url_passthrough`: Now hardcoded to `true` (enables cookieless measurement)
- `gcm_developer_id`: Removed (rarely needed, only for Google-assigned tracking IDs)

#### JavaScript Integration

**Frontend** (`src/utils/consentManager.js`):

```javascript
updateGoogleConsent(preferences) {
  if (!window.surecookiePublicSettings?.gcm_enabled ||
      typeof window.gtag !== 'function') {
    return;
  }

  const consentState = {
    ad_storage: preferences.marketing ? 'granted' : 'denied',
    ad_user_data: preferences.marketing ? 'granted' : 'denied',
    ad_personalization: preferences.marketing ? 'granted' : 'denied',
    analytics_storage: preferences.analytics ? 'granted' : 'denied',
    functionality_storage: preferences.functional ? 'granted' : 'denied',
    security_storage: 'granted',
  };

  // Update Google consent state
  window.gtag('consent', 'update', consentState);

  // Push to GTM dataLayer for custom triggers
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'surecookie_consent_updated',
    consentState,
    surecookiePreferences: preferences
  });

  // Dispatch custom event for third-party integrations
  window.dispatchEvent(new CustomEvent('surecookie_gcm_updated', {
    detail: consentState
  }));
}
```

#### Admin UI Component

Located at: `src/components/GoogleConsentMode/GoogleConsentMode.jsx`

**Route:** `/settings/advanced/google-consent-mode` (legacy `/settings/google-consent-mode` redirects here)

**UI Features:**
- Main toggle (Enable/Disable Google Consent Mode v2)
- Status indicator ("✅ Active" when enabled, shows detected services count)
- Progressive disclosure (Advanced Settings in collapsible Accordion)
- Developer ID input with character validation
- Wait time input with range slider (0-2000ms)
- Ads Data Redaction toggle
- URL Passthrough toggle
- Informational notice about EU/EEA requirement
- Help section with Google documentation links
- ActionCard for save functionality

#### Extensibility Hooks

**PHP Filters:**

```php
// Customize consent parameter mapping
add_filter('surecookie_google_consent_mapping', function($mapping, $preferences) {
  // Example: Always grant functionality_storage
  $mapping['functionality_storage'] = 'granted';
  return $mapping;
}, 10, 2);
```

**JavaScript Events:**

```javascript
// Listen for consent updates
window.addEventListener('surecookie_gcm_updated', (e) => {
  console.log('New consent state:', e.detail);
  // Custom analytics tracking, etc.
});
```

#### Security Measures

1. **Cookie Parsing Security:**
   - `sanitize_text_field()` before JSON decode
   - `urldecode()` for URL-encoded values
   - Validate JSON structure after decode
   - Verify required keys exist

2. **XSS Prevention:**
   - `wp_json_encode()` with `JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT`
   - `esc_js()` for developer ID output
   - Never trust cookie data directly

3. **Input Validation:**
   - Developer ID: Regex `[a-zA-Z0-9_.]*`
   - Wait time: Clamped to 0-2000ms via `min(max())`
   - All settings validated on save

4. **Conflict Prevention:**
   - Detect Google Site Kit's Consent Mode
   - Show admin notice if conflict detected
   - Prevent duplicate script output

#### Performance Optimization

1. **Transient Caching:**
   - Service detection result cached for 24 hours
   - Reduces overhead on every page load
   - Cache key: `surecookie_gcm_services_detected`

2. **Conditional Output:**
   - Script only outputs if Google services detected
   - No unnecessary processing for sites without GTM/GA/Ads

3. **Inline Script:**
   - ~500 bytes minified
   - No external HTTP requests
   - Executes in <1ms

#### Testing

See `TESTING.md` for comprehensive test cases.

**Quick Verification:**
```bash
# Check if script appears
curl -s https://yoursite.com | grep "data-surecookie-gcm"

# Clear service detection cache
wp transient delete surecookie_gcm_services_detected

# Check consent cookie structure
# Browser console:
document.cookie.split('; ')
  .find(row => row.startsWith('surecookie_user_consent'))
```

---

## Admin Dashboard (Force-UI)

### Technology Stack

The admin dashboard is built with:

- **React 18** - UI framework
- **Force-UI** (`@bsf/force-ui`) - BSF's internal component library
- **React Query** (`@tanstack/react-query`) - Server state management
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Utility-first styling

### Force-UI Integration

Force-UI is an internal BSF organization npm package providing consistent UI components:

```bash
# Package in package.json
"@bsf/force-ui": "^1.7.6"
```

Usage in components:

```jsx
import { Button, Input, Select } from '@bsf/force-ui';

const MyComponent = () => (
    <Button variant="primary" size="md">
        Save Settings
    </Button>
);
```

### Admin App Structure

```
src/admin/
├── index.js              # Entry point
├── AdminApp.jsx          # Main app component
├── components/           # Admin-specific components
├── context/              # State management
└── query/                # React Query configuration
```

### Asset Loading (`admin/menu.php`)

```php
// Enqueue admin bundle
wp_enqueue_script(
    'surecookie-admin',
    SURECOOKIE_URL . 'build/admin.js',
    $admin_asset['dependencies'],
    $admin_asset['version'],
    true
);

// Localize data for React
wp_localize_script( 'surecookie-admin', 'surecookieAdminData', [
    'ajax_url'    => admin_url( 'admin-ajax.php' ),
    'nonce'       => wp_create_nonce( 'surecookie_admin_nonce' ),
    'rest_url'    => rest_url( 'surecookie/v1/' ),
    'settings'    => Settings::get(),
    // ... more data
]);
```

---

## REST API Layer

### Namespace & Base URL

```
Namespace: surecookie/v1
Base URL:  /wp-json/surecookie/v1/
```

### API Controllers

All controllers extend `SureCookie\Inc\API\Base`:

| Controller | Endpoints | Purpose |
|------------|-----------|---------|
| `Settings` | `/settings`, `/settings/frontend` | Settings CRUD |
| `Cookies` | `/cookies`, `/cookies/custom` | Cookie management |
| `ConsentLogs` | `/consent-logs`, `/consent-logs/export` | Consent tracking |
| `CookieCategories` | `/cookie-categories` | Category management |
| `Geolocation` | `/geolocation` | Country detection |
| `ScanHistory` | `/scan-history` | Scan records |
| `Onboarding` | `/onboarding` | Setup wizard |
| `Plugin` | `/plugin/conflicts` | Plugin info |

### Creating API Endpoints

```php
<?php
namespace SureCookie\Inc\API;

class YourEndpoint extends Base {

    public function register_routes() {
        register_rest_route(
            $this->get_api_namespace(),
            '/your-endpoint',
            [
                'methods'             => 'GET',
                'callback'            => [ $this, 'get_data' ],
                'permission_callback' => [ $this, 'validate_permission' ],
            ]
        );
    }

    public function get_data( $request ) {
        // Always validate and sanitize
        $param = sanitize_text_field( $request->get_param( 'param' ) );

        return rest_ensure_response( [
            'success' => true,
            'data'    => $result,
        ] );
    }
}
```

---

## Database Layer

### Table Factory (`inc/database/init.php`)

```php
use SureCookie\Inc\Database\Init as Database;

// Get all table instances
$tables = Database::get_instance()->get_tables();

// Access specific table
$consent_log = $tables['consent_log'];
```

### Consent Log Schema

```sql
CREATE TABLE wp_surecookie_consent_log (
    id          BIGINT(20) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ip_address  VARCHAR(45),           -- IPv4/IPv6 support
    user_id     BIGINT(20),            -- WordPress user ID
    preferences LONGTEXT,              -- JSON consent choices
    action      VARCHAR(50),           -- accept, decline, etc.
    user_agent  TEXT,                  -- Browser info
    country     VARCHAR(100),          -- Geolocation
    version     VARCHAR(10),           -- Schema version
    timestamp   DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Creating New Tables

Extend `SureCookie\Inc\Database\Base`:

```php
<?php
namespace SureCookie\Inc\Database;

class YourTable extends Base {

    protected $table_name = 'surecookie_your_table';

    public function get_schema() {
        return "
            id BIGINT(20) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ";
    }
}
```

---

## Frontend Architecture

### Three Entry Points

| Entry | Bundle | Purpose |
|-------|--------|---------|
| Admin | `build/admin.js` | Dashboard SPA |
| Public | `build/public.js` | Cookie banner |
| Onboarding | `build/onboarding.js` | Setup wizard |

### Component Organization

```
src/components/
├── Dashboard/           # Dashboard overview
├── BannerContent/       # Banner text settings
├── BannerLayout/        # Banner positioning
├── CookieCategories/    # Category management
├── CookieSettings/      # Cookie configuration
├── CreateCustomCookies/ # Custom cookie form
├── ConsentLogs/         # Log viewer
├── ScanCookies/         # Scanner UI
├── PreferencesModal/    # User preferences
├── GeoRules/            # Geo-targeting
└── [14+ more...]
```

### State Management

- **React Context** for local UI state
- **React Query** for server state (API data)
- **Custom Zustand stores** via `src/shared/createStore/`

---

## Coding Standards

### PHP Standards

Follow **WordPress Coding Standards (WPCS)**:

```php
// Naming
function surecookie_get_settings() {}    // snake_case for functions
class Cookie_Manager {}                   // PascalCase for classes
$cookie_name = 'value';                   // snake_case for variables

// Documentation
/**
 * Get cookie settings.
 *
 * @since 1.0.0
 * @param string $key Setting key.
 * @return mixed Setting value.
 */
public function get_setting( $key ) {}

// Security
$value = sanitize_text_field( $_POST['input'] );
echo esc_html( $output );
wp_verify_nonce( $nonce, 'action' );
current_user_can( 'manage_options' );
```

### JavaScript Standards

```javascript
// Components - PascalCase
const BannerSettings = () => { ... };

// Functions/Variables - camelCase
const handleSubmit = () => { ... };
const isEnabled = true;

// File naming
// ComponentName.jsx for components
// use-hook-name.js for hooks
// utils.js for utilities
```

### CSS Standards

```css
/* BEM-like naming for custom styles */
.surecookie-banner {}
.surecookie-banner__content {}
.surecookie-banner--dark {}

/* Tailwind utilities for layouts */
<div className="flex items-center gap-4 p-6">
```

### Code Quality Tools

```bash
# PHP
composer run phpcs          # WordPress coding standards
composer run phpstan        # Static analysis (Level 2)
composer run insights       # Code quality metrics

# JavaScript
npm run lint:js            # ESLint
npm run lint:css           # Stylelint
npm run format             # Prettier
```

---

## Development Guidelines

### Setting Up Development Environment

```bash
# Install dependencies
composer install
npm install

# Development build (with watch)
npm run start

# Production build
npm run build

# Run all linters
npm run lint
composer run check
```

### Adding a New Feature

1. **Plan the module structure** under `inc/modules/`
2. **Create PHP classes** with proper namespacing
3. **Add REST endpoints** if needed
4. **Create React components** in `src/components/`
5. **Write tests** for critical functionality
6. **Document** in PHPDoc and JSDoc

### Git Workflow

```bash
# Branch naming
feature/your-feature-name
fix/bug-description
refactor/what-changed

# Commit messages
feat: add geo-targeting module
fix: resolve banner z-index issue
refactor: optimize script blocking
```

---

## Security Practices

### Input Validation & Sanitization

```php
// Always sanitize user input
$text   = sanitize_text_field( $input );
$email  = sanitize_email( $input );
$url    = esc_url_raw( $input );
$html   = wp_kses_post( $input );
$int    = absint( $input );
$array  = array_map( 'sanitize_text_field', $input );
```

### Output Escaping

```php
// Always escape output
echo esc_html( $text );
echo esc_attr( $attribute );
echo esc_url( $url );
echo wp_kses_post( $html );
```

### Nonce Verification

```php
// Create nonce
wp_nonce_field( 'surecookie_action', 'surecookie_nonce' );

// Verify nonce
if ( ! wp_verify_nonce( $_POST['surecookie_nonce'], 'surecookie_action' ) ) {
    wp_die( 'Security check failed' );
}
```

### Capability Checks

```php
// Always verify user capabilities
if ( ! current_user_can( 'manage_options' ) ) {
    wp_die( 'Unauthorized access' );
}
```

### SQL Safety

```php
global $wpdb;

// Use prepare() for all queries with variables
$results = $wpdb->get_results(
    $wpdb->prepare(
        "SELECT * FROM {$wpdb->prefix}surecookie_logs WHERE id = %d",
        $id
    )
);
```

---

## Performance Considerations

### Frontend Optimization

- **Lazy loading:** Load banner JS only when needed
- **Code splitting:** Separate vendor chunks
- **Minification:** All production assets minified
- **Tree shaking:** Remove unused code

### Backend Optimization

- **Transient caching:** Cache API responses
- **Lazy initialization:** Load modules only when needed
- **Database indexing:** Proper indexes on query columns
- **Batch operations:** Group database writes

### Asset Loading

```php
// Conditional loading - only load where needed
add_action( 'wp_enqueue_scripts', function() {
    if ( ! surecookie_should_show_banner() ) {
        return;
    }
    wp_enqueue_script( 'surecookie-public' );
});
```

### Caching Considerations

```php
// Clear cache when settings change
add_action( 'surecookie_settings_updated', function() {
    // Clear page cache
    if ( function_exists( 'wp_cache_flush' ) ) {
        wp_cache_flush();
    }

    // Clear transients
    delete_transient( 'surecookie_settings_cache' );
});
```

---

## Key Classes Reference

| Class | Location | Purpose |
|-------|----------|---------|
| `SureCookie_Loader` | `loader.php` | Plugin bootstrap |
| `Menu` | `admin/menu.php` | Admin interface |
| `Frontend` | `core/frontend.php` | Public assets |
| `Settings` | `inc/functions/settings.php` | Settings management |
| `Base` (API) | `inc/api/base.php` | REST controller base |
| `Base` (DB) | `inc/database/base.php` | Table base class |
| `GetInstance` | `inc/traits/get-instance.php` | Singleton trait |

---

## Support & Resources

- **Main Website:** [surecookie.com](https://surecookie.com)
- **Force-UI Docs:** Internal BSF documentation
- **WordPress Standards:** [developer.wordpress.org](https://developer.wordpress.org/coding-standards/)

---

*This documentation is maintained as part of the SureCookie project. For AI assistants and developers working on this codebase, please refer to `CLAUDE.md` for additional context and workflow guidelines.*
