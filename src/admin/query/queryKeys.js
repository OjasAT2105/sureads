/**
 * Query Keys Factory
 *
 * Centralized query key definitions for consistent cache management.
 * Each key is structured as an array where:
 * - First element identifies the resource type
 * - Subsequent elements include parameters for cache differentiation
 */

export const queryKeys = {
	/**
	 * Settings query keys
	 */
	settings: {
		all: [ 'settings' ],
		detail: () => [ ...queryKeys.settings.all, 'detail' ],
	},

	/**
	 * Consent logs query keys
	 * Supports pagination and filter parameters for separate cache entries
	 */
	consentLogs: {
		all: [ 'consentLogs' ],
		list: ( params ) => [ ...queryKeys.consentLogs.all, 'list', params ],
		recent: ( limit ) => [ ...queryKeys.consentLogs.all, 'recent', limit ],
		uniqueCountries: [ 'consentLogs', 'uniqueCountries' ],
	},

	/**
	 * Cookies query keys
	 * Supports pagination parameters
	 */
	cookies: {
		all: [ 'cookies' ],
		scanned: () => [ ...queryKeys.cookies.all, 'scanned' ],
	},

	/**
	 * Scan history query keys
	 * Supports pagination and latest scan retrieval
	 */
	scanHistory: {
		all: [ 'scanHistory' ],
		latest: () => [ ...queryKeys.scanHistory.all, 'latest' ],
		list: ( params ) => [ ...queryKeys.scanHistory.all, 'list', params ],
	},

	/**
	 * Conflicting plugins query keys
	 */
	conflictingPlugins: {
		all: [ 'conflictingPlugins' ],
		list: () => [ ...queryKeys.conflictingPlugins.all, 'list' ],
	},

	/**
	 * Plugin management query keys
	 */
	pluginManagement: {
		all: [ 'pluginManagement' ],
		promotional: () => [ ...queryKeys.pluginManagement.all, 'promotional' ],
	},

	/**
	 * Cookie categories query keys
	 */
	cookieCategories: {
		all: [ 'cookieCategories' ],
		list: () => [ ...queryKeys.cookieCategories.all, 'list' ],
		detail: ( id ) => [ ...queryKeys.cookieCategories.all, 'detail', id ],
	},

	/**
	 * Custom cookies query keys
	 */
	customCookies: {
		all: [ 'customCookies' ],
		list: () => [ ...queryKeys.customCookies.all, 'list' ],
		detail: ( id ) => [ ...queryKeys.customCookies.all, 'detail', id ],
	},

	/**
	 * Site scanner query keys
	 */
	siteScanner: {
		all: [ 'siteScanner' ],
		status: () => [ ...queryKeys.siteScanner.all, 'status' ],
		logs: () => [ ...queryKeys.siteScanner.all, 'logs' ],
		quota: () => [ ...queryKeys.siteScanner.all, 'quota' ],
	},

	/**
	 * Scanned resources query keys (scan-detected scripts/iframes)
	 */
	scannedResources: {
		all: [ 'scannedResources' ],
		list: () => [ ...queryKeys.scannedResources.all, 'list' ],
	},

	/**
	 * Cookie policy page query keys
	 *
	 * Keyed by post ID so CookiePolicy and PreviewBanner share one cache
	 * entry per selected page — one fetch instead of two when both are mounted.
	 */
	cookiePolicyPage: {
		all: [ 'cookiePolicyPage' ],
		detail: ( id ) => [ ...queryKeys.cookiePolicyPage.all, 'detail', id ],
	},
};
