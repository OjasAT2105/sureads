/**
 * API Service
 * All API functions related to Admin settings are defined here.
 */
import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';

/**
 * Get settings API
 *
 * @return {Promise} Promise object representing the API response.
 */
export const getSettingsAPI = () => {
	return apiFetch( {
		method: 'GET',
		path: '/surecookie/v1/admin/settings',
	} );
};

/**
 * Update settings API
 *
 * @param {Object} settings Settings object.
 * @return {Promise} Promise object representing the API response.
 */
export const updateSettingsAPI = ( settings ) => {
	return apiFetch( {
		method: 'POST',
		path: '/surecookie/v1/admin/settings',
		data: { data: settings },
	} );
};

/**
 * Get consent logs API
 *
 * @param {number} page            Page number.
 * @param {number} perPage         Number of items per page.
 * @param {Object} filters         Filter options.
 * @param {string} filters.search  Search keyword for IP address or Session ID.
 * @param {string} filters.action  Action type filter (accepted, declined, partially_accepted).
 * @param {string} filters.country Country filter.
 * @return {Promise} Promise object representing the API response.
 */
export const getConsentLogsAPI = ( page, perPage, filters = {} ) => {
	const queryArgs = {
		page,
		limit: perPage,
	};

	// Add filters if provided
	if ( filters.search ) {
		queryArgs.search = filters.search;
	}
	if ( filters.action ) {
		queryArgs.log_action = filters.action;
	}
	if ( filters.country ) {
		queryArgs.country = filters.country;
	}

	return apiFetch( {
		method: 'GET',
		path: addQueryArgs( '/surecookie/v1/consent-logs/get-logs', queryArgs ),
	} );
};

/**
 * Get unique countries from consent logs
 *
 * @return {Promise} Promise object representing the API response.
 */
export const getUniqueCountriesAPI = () => {
	return apiFetch( {
		method: 'GET',
		path: '/surecookie/v1/consent-logs/unique-countries',
	} );
};

/**
 * Delete consent log(s) API - handles both single and bulk deletion
 *
 * @param {number|Array<number>} logId Single log ID or array of log IDs to delete.
 * @return {Promise} Promise object representing the API response.
 */
export const deleteConsentLogAPI = ( logId ) => {
	// Handle bulk deletion (array of IDs)
	if ( Array.isArray( logId ) ) {
		return apiFetch( {
			method: 'DELETE',
			path: '/surecookie/v1/consent-logs/delete-log',
			data: { log_id: logId },
		} );
	}

	// Handle single deletion
	return apiFetch( {
		method: 'DELETE',
		path: addQueryArgs( '/surecookie/v1/consent-logs/delete-log', {
			log_id: logId,
		} ),
	} );
};

/**
 * Get conflicting plugins API
 *
 * @return {Promise} Promise object representing the API response.
 */
export const getConflictingPluginsAPI = () => {
	return apiFetch( {
		method: 'GET',
		path: '/surecookie/v1/plugin/get-conflicts',
	} );
};

/**
 * Deactivate plugin API
 *
 * @param {string} pluginPath Plugin path to deactivate.
 * @return {Promise} Promise object representing the API response.
 */
export const deactivatePluginAPI = ( pluginPath ) => {
	return apiFetch( {
		method: 'POST',
		path: '/surecookie/v1/plugin/deactivate',
		data: { plugin_path: pluginPath },
	} );
};

/**
 * Fetch image data by URL.
 *
 * @param {string} imageUrl The URL of the image to fetch.
 * @return {Promise} A promise that resolves to the image data.
 */
export const fetchImageDataByUrl = async ( imageUrl ) => {
	if ( ! imageUrl ) {
		return null;
	}

	// Extract filename variations for better search
	const url = new URL( imageUrl );
	const pathname = url.pathname;
	const filename = pathname.split( '/' ).pop().split( '?' )[ 0 ];

	// Remove common optimization suffixes (webp, scaled, etc.)
	const baseFilename = filename
		.replace( /-\d+x\d+\.(jpg|jpeg|png|gif|webp)$/i, '' ) // Remove dimension suffixes
		.replace( /-scaled\.(jpg|jpeg|png|gif|webp)$/i, '' ) // Remove -scaled suffix
		.replace( /\.(webp)$/i, '' ) // Remove .webp extension
		.replace( /(-optimized|-compressed)/i, '' ); // Remove optimization keywords

	// Try multiple search strategies
	const searchStrategies = [
		// 1. Search by exact filename
		{ search: filename },
		// 2. Search by base filename without optimization suffixes
		{ search: baseFilename },
		// 3. Search by filename without extension
		{ search: filename.replace( /\.[^/.]+$/, '' ) },
		// 4. Search by base filename without extension
		{ search: baseFilename.replace( /\.[^/.]+$/, '' ) },
	];

	for ( const strategy of searchStrategies ) {
		try {
			const response = await apiFetch( {
				path: addQueryArgs( '/wp/v2/media', {
					search: strategy.search,
					media_type: 'image',
					slug: strategy.search, // Use slug for better matching
					per_page: 20, // Increase results to find better matches
				} ),
				method: 'GET',
			} );

			if ( response && response.length > 0 ) {
				// Try to find exact match first
				const exactMatch = response.find( ( media ) => {
					const mediaUrl = media.source_url || media.url;
					const mediaFilename = mediaUrl
						.split( '/' )
						.pop()
						.split( '?' )[ 0 ];
					return (
						mediaFilename === filename ||
						mediaUrl.includes( baseFilename ) ||
						mediaFilename.includes( baseFilename )
					);
				} );

				if ( exactMatch ) {
					return exactMatch;
				}

				// Return first result if no exact match
				return response[ 0 ];
			}
		} catch ( error ) {
			continue;
		}
	}

	// If all strategies fail, try a broader search using just the base name
	try {
		const broadSearch = baseFilename.split( '-' )[ 0 ]; // Get first part before any dashes
		const response = await apiFetch( {
			path: addQueryArgs( '/wp/v2/media', {
				search: broadSearch,
				media_type: 'image',
				per_page: 50,
			} ),
			method: 'GET',
		} );

		if ( response && response.length > 0 ) {
			return response[ 0 ];
		}
	} catch ( error ) {
		// Ignore errors from the broad search.
	}

	return null;
};

/**
 * AbortController for searchPagesAPI — cancels in-flight requests on rapid re-calls.
 *
 * @type {AbortController|null}
 */
let searchPagesController = null;

/**
 * Search Pages API — Cookie Scanner surface (page-locked for MVP).
 *
 * Hits WordPress core's `/wp/v2/pages` endpoint directly so the scanner stays
 * strictly page-only and is not affected by the `surecookie_searchable_post_types`
 * filter (which governs only the Cookie Policy page picker). Used by
 * `ScanCookies.jsx` and the onboarding Scan wizard.
 *
 * Returns the WP core shape: `[{ id, title: { rendered }, link }, ...]`.
 *
 * Aborts the previous in-flight request when called again before it resolves,
 * preventing stale results from overriding fresh ones.
 *
 * @param {string} search Search keyword.
 * @return {Promise} Promise resolving to `Array<{ id, title: { rendered }, link }>`.
 */
export const searchPagesAPI = ( search ) => {
	if ( searchPagesController ) {
		searchPagesController.abort();
	}
	searchPagesController = new AbortController();

	return apiFetch( {
		path: addQueryArgs( '/wp/v2/pages', {
			search,
			per_page: 20,
			status: 'publish',
			_fields: 'id,title,link',
		} ),
		method: 'GET',
		signal: searchPagesController.signal,
	} );
};

/**
 * Abort any in-flight searchPagesAPI request.
 * Call this on component unmount to prevent state updates on unmounted components.
 *
 * @return {void}
 */
export const abortSearchPages = () => {
	if ( searchPagesController ) {
		searchPagesController.abort();
		searchPagesController = null;
	}
};

/**
 * AbortController for searchPolicyPagesAPI — separate from searchPagesController
 * so CookiePolicy and the scanner surfaces don't cancel each other's requests
 * if mounted concurrently.
 *
 * @type {AbortController|null}
 */
let searchPolicyPagesController = null;

/**
 * Search Policy Pages API — Cookie Policy picker surface (filter-extensible).
 *
 * Hits the plugin's `/surecookie/v1/posts/search` endpoint, which defaults to
 * the `page` post type and is extensible via the `surecookie_searchable_post_types`
 * filter. Used by `CookiePolicy.jsx`.
 *
 * Unwraps the `{ success: true, data: [...] }` envelope so consumers get the
 * flat list shape directly.
 *
 * @param {string} search Search keyword.
 * @return {Promise} Promise resolving to `Array<{ id, title }>`.
 */
export const searchPolicyPagesAPI = ( search ) => {
	if ( searchPolicyPagesController ) {
		searchPolicyPagesController.abort();
	}
	searchPolicyPagesController = new AbortController();

	return apiFetch( {
		path: addQueryArgs( '/surecookie/v1/posts/search', {
			search,
			per_page: 20,
		} ),
		method: 'GET',
		signal: searchPolicyPagesController.signal,
	} ).then( ( response ) => response?.data || [] );
};

/**
 * Abort any in-flight searchPolicyPagesAPI request.
 *
 * @return {void}
 */
export const abortSearchPolicyPages = () => {
	if ( searchPolicyPagesController ) {
		searchPolicyPagesController.abort();
		searchPolicyPagesController = null;
	}
};

/**
 * Fetch a single post by ID for the Cookie Policy page picker.
 *
 * Works for any post_type that passes the `surecookie_searchable_post_types`
 * allowlist (default: `page`). Returns a flat object with the post fields
 * merged at the top level by the server's SendJson wrapper — i.e.
 * `{ success: true, id, title, status, link }`. Consumers read fields directly
 * off the resolved value (e.g. `post.status`) — the `success` flag is benign
 * extra data. Server returns 404 for unknown/unpublished/disallowed IDs, which
 * apiFetch surfaces as a rejection caught by callers.
 *
 * @param {number} postId Post ID.
 * @return {Promise} Promise resolving to `{ id, title, status, link }`.
 */
export const getPostByIdAPI = ( postId ) => {
	const id = parseInt( postId, 10 );
	if ( ! id || id <= 0 ) {
		// Developer-facing — callers swallow via .catch and fall back to no-data UI.
		return Promise.reject( new Error( 'Invalid post ID' ) );
	}
	return apiFetch( {
		path: `/surecookie/v1/posts/${ id }`,
		method: 'GET',
	} );
};

/**
 * Initiate pages scan API
 *
 * @param {Object} pages Pages object.
 * @return {Promise} Promise object representing the API response.
 */
export const initiatePagesScanAPI = ( pages ) => {
	return apiFetch( {
		method: 'POST',
		path: '/surecookie/v1/site-scanner/initiate',
		data: { pages },
	} );
};

/**
 * Get scanning progress status logs
 *
 * @return {Promise} Promise object representing the API response.
 */
export const getScanningLogsAPI = async () => {
	return await apiFetch( {
		method: 'GET',
		path: '/surecookie/v1/site-scanner/get-logs',
	} );
};

/**
 * Get scan status API
 *
 * @return {Promise} Promise object representing the API response.
 */
export const getScanStatusAPI = async () => {
	return await apiFetch( {
		method: 'GET',
		path: '/surecookie/v1/site-scanner/status',
	} );
};

/**
 * Get the daily scan quota (cache-first by default).
 *
 * @param {Object}  options         Options.
 * @param {boolean} options.refresh When true, bypasses the cache and hits the SaaS directly.
 * @return {Promise} Promise object representing the API response.
 */
export const getScanQuotaAPI = async ( { refresh = false } = {} ) => {
	const path = refresh
		? '/surecookie/v1/site-scanner/quota?refresh=1'
		: '/surecookie/v1/site-scanner/quota';
	return await apiFetch( { method: 'GET', path } );
};

/**
 * Get scanned resources (scan-detected scripts and iframes)
 *
 * @return {Promise} Promise object representing the API response.
 */
export const getScannedResourcesAPI = async () => {
	return await apiFetch( {
		method: 'GET',
		path: '/surecookie/v1/scanned-resources',
	} );
};

/**
 * Cancel an active scan
 *
 * @return {Promise} Promise object representing the API response.
 */
export const cancelScanAPI = async () => {
	return await apiFetch( {
		method: 'POST',
		path: '/surecookie/v1/site-scanner/cancel',
	} );
};

/**
 * Generate Cookie Policy Page API
 *
 * Creates a published WordPress page containing the cookie policy shortcode,
 * or returns the existing page if one already exists.
 *
 * @return {Promise} Promise object representing the API response.
 */
export const generateCookiePolicyPageAPI = () => {
	return apiFetch( {
		method: 'POST',
		path: '/surecookie/v1/cookie-policy/generate-page',
	} );
};

/**
 * Get scanned cookies
 *
 * @return {Promise} Scanned cookies data
 */
export const getScannedCookiesAPI = async () => {
	return await apiFetch( {
		method: 'GET',
		path: '/surecookie/v1/cookies/scanned-results',
	} );
};

/**
 * Fetch AI authentication status.
 *
 * @return {Promise<Object>} The authentication status.
 */
export const getAuthAPI = () => {
	return apiFetch( { path: '/surecookie/v1/auth' } );
};

/**
 * Save AI access token.
 *
 * @param {string} accessKey The access token.
 * @return {Promise<Object>} The response from the API.
 */
export const saveAuthAccessTokenAPI = ( accessKey ) => {
	return apiFetch( {
		path: '/surecookie/v1/auth',
		method: 'POST',
		data: { accessKey },
	} );
};
