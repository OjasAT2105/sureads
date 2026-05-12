# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

**SureCookie** is a WordPress plugin for cookie consent management with GDPR/CCPA compliance. It provides cookie scanning, consent banners, consent logging, and geo-based rules.

- **Plugin slug:** `surecookie`
- **Version:** 0.0.1
- **Requires:** WordPress 6.7+, PHP 7.4+
- **Text Domain:** `surecookie`
- **Main file:** `surecookie.php`

## Tech Stack

### Backend (PHP)
- WordPress plugin API (hooks, filters, REST API, custom DB tables)
- PHPCS with WPCS + VIP + PHPCompatibility standards
- PHPStan for static analysis
- PHPUnit with wp-phpunit for testing
- PHP Insights for code quality

### Frontend (React)
- React 18 via `@wordpress/scripts` (webpack)
- `@bsf/force-ui` component library
- `@tanstack/react-query` for data fetching/caching
- `react-router-dom` for admin SPA routing
- TailwindCSS for styling
- `zod` for validation
- `lucide-react` for icons

### Build Tools
- `@wordpress/scripts` (webpack-based build)
- Grunt for asset minification
- PostCSS + Autoprefixer + TailwindCSS pipeline

## Quick Reference

| Task | Command |
|------|---------|
| Build JS/CSS (production) | `npm run build` |
| Watch JS/CSS (development) | `npm run start` |
| Lint PHP | `composer lint` |
| Fix PHP formatting | `composer format` |
| Lint + format PHP | `composer lint-and-format` |
| PHPStan analysis | `composer phpstan` |
| PHPStan + format | `composer stan-and-format` |
| PHP Insights | `composer insights` |
| PHP Insights (fix) | `composer insights:fix` |
| PHPUnit tests | `composer test` |
| Generate PHPStan baseline | `composer gen-baseline` |
| Update stubs | `composer update-stubs` |
| Lint JS | `npm run lint-js` |
| Fix JS lint | `npm run lint-js:fix` |
| Lint CSS | `npm run lint-css` |
| Fix CSS lint | `npm run lint-css:fix` |
| Prettier check | `npm run pretty` |
| Prettier fix | `npm run pretty:fix` |
| Full scan (all linters) | `npm run scanner` |
| Full fix (all fixers) | `npm run fixer` |
| Make .pot file | `npm run i18n` |
| JS unit tests | `npm run test:unit` |
| E2E tests | `npm run test:e2e` |
| Build plugin zip | `npm run plugin-zip` |

## Repository Structure

```
surecookie/
├── surecookie.php          # Main plugin file (constants, bootstrap)
├── loader.php              # Plugin loader / autoloader
├── index.php               # Security index
├── inc/                    # PHP includes (core plugin classes)
├── admin/                  # PHP admin pages/functionality
├── core/                   # Core PHP classes
├── src/                    # React source code
│   ├── admin/              # Admin SPA (settings pages)
│   │   ├── components/     # Admin-specific components
│   │   ├── context/        # Settings context/provider
│   │   ├── query/          # React Query hooks
│   │   └── services/       # API service layers
│   ├── components/         # Shared React components
│   ├── contexts/           # Shared contexts
│   ├── onboarding/         # Onboarding wizard
│   ├── public/             # Frontend banner components
│   ├── shared/             # Shared utilities, hooks, icons
│   └── utils/              # Utility functions
├── build/                  # Compiled JS/CSS output (generated)
├── assets/                 # Static assets (images, etc.)
├── languages/              # i18n translation files
├── tests/                  # Test files
│   └── php/stubs/          # PHPStan stubs
├── bin/                    # Build/CI scripts
├── docs/                   # Documentation
├── vendor/                 # Composer dependencies (gitignored)
├── node_modules/           # npm dependencies (gitignored)
├── webpack.config.js       # Webpack configuration
├── tailwind.config.js      # TailwindCSS configuration
├── phpcs.xml.dist          # PHPCS configuration
├── phpstan.neon            # PHPStan configuration
├── phpstan-baseline.neon   # PHPStan baseline
├── .eslintrc.js            # ESLint configuration
├── .prettierrc.js          # Prettier configuration
├── .stylelintrc            # Stylelint configuration
├── Gruntfile.js            # Grunt tasks (minification)
├── composer.json           # PHP dependencies
└── package.json            # JS dependencies
```

## Architecture Patterns

### PHP Patterns
- **Constants:** All plugin constants defined in `surecookie.php` with `SURECOOKIE_` prefix
- **Capability check:** Use `SURECOOKIE_CAPABILITY` (`manage_options`) for admin access
- **DB tables:** Custom table for consent logs (`SURECOOKIE_CONSENT_LOG_DB`)
- **Options:** Settings stored via `SURECOOKIE_SETTINGS_OPTION` in wp_options
- **Security:** Always check `ABSPATH`, use nonces, sanitize input, escape output
- **Text domain:** Always use `'surecookie'` for i18n strings

### React Patterns
- **Component structure:** Each component in its own directory with `index.js` barrel export
- **Data fetching:** Use React Query hooks in `src/admin/query/hooks/`
- **API calls:** Service layer in `src/admin/services/` using `@wordpress/api-fetch`
- **State management:** Settings context via `src/admin/context/`
- **Styling:** TailwindCSS utility classes + `@bsf/force-ui` components
- **Class merging:** Use `clsx` + `tailwind-merge` for conditional classes

## Current Focus

<!-- Update this section with the current sprint/focus areas -->
- Cookie consent banner customization and animations
- Consent logs with filtering and session tracking
- WordPress.org submission preparation

## Gotchas

1. **Build before testing:** Run `npm run build` before testing PHP-side to ensure JS/CSS assets exist
2. **WordPress Scripts:** Uses `@wordpress/scripts` — do NOT add custom webpack entries without extending `webpack.config.js`
3. **Force UI:** The `@bsf/force-ui` package is a private GitHub dependency — requires git access
4. **Node version:** Pinned to Node 18.15.0 via Volta — check `.nvmrc` or `package.json` engines
5. **React version:** Pinned to React 18.3.1 via `resolutions` in `package.json`
6. **PHPCS baseline:** If PHPStan shows many existing violations, regenerate baseline with `composer gen-baseline`
7. **Stubs:** After significant PHP changes, update stubs with `composer update-stubs`
8. **i18n:** All user-facing strings must use `__()`, `_e()`, `esc_html__()` etc. with `'surecookie'` domain
9. **REST API:** Use `@wordpress/api-fetch` (not raw fetch) for WP REST API calls — handles nonces automatically
10. **TailwindCSS:** Config is in `tailwind.config.js` — check `content` paths if new component directories are added
