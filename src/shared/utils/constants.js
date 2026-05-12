import { __ } from '@wordpress/i18n';
import { addUtm } from './helpers';

/**
 * Shared constants for SureCookie plugin
 */

// Default cookie categories
export const DEFAULT_CATEGORIES =
	window?.surecookieAdminData?.cookieCategories || [];

// Default button order
export const DEFAULT_BUTTON_ORDER = [
	'decline',
	'preferences',
	'accept',
	'accept_all',
];

// Z-index values — must match CSS custom properties in style.css.
// 2147483647 = max signed 32-bit int, industry standard for consent tools.
export const Z_INDEX = {
	BANNER: 2147483646,
	MODAL: 2147483647,
	FLOATING_BUTTON: 2147483645,
};

// Consent action types
export const CONSENT_ACTIONS = {
	ACCEPTED: 'accepted',
	DECLINED: 'declined',
	PARTIALLY_ACCEPTED: 'partially_accepted',
};

// Local storage keys
export const STORAGE_KEYS = {
	PREFERENCES: 'surecookie_preferences',
	CONSENT: 'surecookie_user_consent',
};

// Default consent duration in days
export const DEFAULT_CONSENT_DURATION = 365;

// Color palettes for banner layout (convert object to array)
const colorPalettesData = window?.surecookieAdminData?.colorPalettes || {};
export const COLOR_PALETTES = Object.values( colorPalettesData );

// Re-consent shortcode.
export const RECONSENT_SHORTCODE = '[surecookie_reconsent_button]';

// Re-consent tab slugs.
export const TAB_MENU = 'menu';
export const TAB_SHORTCODE = 'shortcode';
export const TAB_FLOATING_WIDGET = 'floating-widget';

// External links.
export const USAGE_DATA_LINK = addUtm(
	'https://surecookie.com/share-usage-data/',
	{ content: 'usage_optin' }
);

/**
 * Resolve a UTM-tagged outbound surecookie.com URL for a given in-plugin edge.
 *
 * Reads `window.surecookieAdminData.website_links[key]` (or the onboarding /
 * public localize buckets), each pre-built server-side by
 * `LocalizeData::get_website_links()`. Covers both informational links
 * (`help_center`, `banner_branding`, …) and Pro upgrade CTAs (keys prefixed
 * `pricing_`, e.g. `pricing_admin_toolbar_upgrade`). Edges are defined once
 * on the PHP side so attribution stays centralized and auditable.
 *
 * When localize data is absent (rare — e.g. script loaded before
 * wp_localize_script), falls back to `addUtm()` on a hardcoded
 * `https://surecookie.com/{fallbackPath}`.
 *
 * @param {string} key          Edge identifier, e.g. 'help_center', 'pricing_admin_toolbar_upgrade'.
 * @param {string} fallbackPath Path appended to surecookie.com/ when the map lookup misses.
 * @return {string} A UTM-ready URL.
 */
export const getSureCookieLink = ( key, fallbackPath = '' ) => {
	const data =
		window?.surecookieAdminData ||
		window?.surecookieOnboardingData ||
		window?.surecookiePublicSettings;

	if ( key && data?.website_links?.[ key ] ) {
		return data.website_links[ key ];
	}

	return addUtm( `https://surecookie.com/${ fallbackPath }`, {
		content: key,
	} );
};

// Consent logs retention period options.
export const LOG_RETENTION_OPTIONS = [
	{ value: '30_days', label: __( '30 days', 'surecookie' ) },
	{ value: '60_days', label: __( '60 days', 'surecookie' ) },
	{ value: '90_days', label: __( '90 days', 'surecookie' ) },
	{ value: '365_days', label: __( '365 days', 'surecookie' ) },
	{ value: 'never', label: __( 'Never', 'surecookie' ) },
];
