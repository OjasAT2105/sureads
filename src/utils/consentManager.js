/**
 * SureCookie - Cookie Consent Manager
 * Manages user consent preferences and controls cookie/script execution
 */

import { updateConsentLogAPI } from '@/public/services/apis';

/* global */

/**
 * Original-type attribute for the LEGACY `data-consent` channel.
 *
 * This is the public API page authors + third-party integrations use to
 * preserve the `type` of scripts they mark with `data-consent="..."`. It is
 * the attribute name defined by the issue spec (brainstormforce/surecookie#175).
 * Nothing in THIS plugin's PHP writes it; it is authored by hand in HTML.
 */
export const LEGACY_ORIGINAL_TYPE_ATTR = 'data-original-type';

/**
 * Original-type attribute for the INTERNAL `data-surecookie-*` channel.
 *
 * Written by the PHP blocker at `inc/modules/script-blocking/blocker.php`
 * when it rewrites `<script type="module">` → `<script type="text/plain"
 * data-surecookie-original-type="module">`. This is a SureCookie-internal
 * contract — never surfaced to page authors.
 */
export const SURECOOKIE_ORIGINAL_TYPE_ATTR = 'data-surecookie-original-type';

/**
 * Sentinel stored in either original-type attribute when the original
 * `<script>` had no `type` (or used a non-allowlisted one). The unblocked
 * script is then created without a `type` attribute so the browser falls
 * back to its default (classic `text/javascript`).
 */
export const ORIGINAL_TYPE_NONE = 'none';

/**
 * Script `type` values we trust to restore onto the unblocked `<script>`.
 * Mirrors the allowlist in `Blocker::modify_script_tag()` so invalid or
 * attacker-injected values cannot survive the round-trip.
 */
const ALLOWED_SCRIPT_TYPES = new Set( [
	'text/javascript',
	'module',
	'application/javascript',
	'application/ecmascript',
	'text/ecmascript',
	'importmap',
	'speculationrules',
] );

/**
 * Read the allowlisted original `type` from a blocked script element.
 *
 * The attribute name differs between the two channels — pass
 * {@link LEGACY_ORIGINAL_TYPE_ATTR} from {@link ConsentManager#executeScript}
 * and {@link SURECOOKIE_ORIGINAL_TYPE_ATTR} from
 * {@link ConsentManager#executeBlockedScript}.
 *
 * @param {Element} blockedScript Blocked `<script>` element.
 * @param {string}  attrName      Attribute name to read.
 * @return {string|null} Original type (e.g. `"module"`) when present and
 *                        allowlisted; `null` when absent, `"none"`, or
 *                        an unrecognized value.
 */
function resolveOriginalScriptType( blockedScript, attrName ) {
	const raw = blockedScript.getAttribute( attrName );
	if ( ! raw || raw === ORIGINAL_TYPE_NONE ) {
		return null;
	}
	const normalized = raw.toLowerCase().trim();
	return ALLOWED_SCRIPT_TYPES.has( normalized ) ? normalized : null;
}

class ConsentManager {
	constructor() {
		this.CONSENT_COOKIE_NAME = 'surecookie_user_consent';
		this.SESSION_COOKIE_NAME = 'surecookie_session_id';
		this.CONSENT_COOKIE_EXPIRY = 365; // Default days, will be updated dynamically
		this.SESSION_COOKIE_EXPIRY = 365; // 1 year for session tracking
		this.consentData = null;
		this.sessionId = null;
		this.dynamicObserver = null;
		this.loadConsent();
		this.loadOrCreateSessionId();
	}

	/**
	 * Load or create a session ID for tracking consent across visits
	 */
	loadOrCreateSessionId() {
		const existingSessionId = this.getCookie( this.SESSION_COOKIE_NAME );

		if ( existingSessionId ) {
			this.sessionId = existingSessionId;
		} else {
			this.sessionId = this.generateUUID();
			this.setCookie(
				this.SESSION_COOKIE_NAME,
				this.sessionId,
				this.SESSION_COOKIE_EXPIRY
			);
		}

		return this.sessionId;
	}

	/**
	 * Generate a UUID v4 string
	 *
	 * @return {string} UUID v4
	 */
	generateUUID() {
		if ( typeof crypto !== 'undefined' && crypto.randomUUID ) {
			return crypto.randomUUID();
		}

		// Fallback for older browsers.
		return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
			/[xy]/g,
			function ( c ) {
				const r = Math.floor( Math.random() * 16 );
				const v = c === 'x' ? r : ( r % 4 ) + 8;
				return v.toString( 16 );
			}
		);
	}

	/**
	 * Get the current session ID
	 *
	 * @return {string} Session ID
	 */
	getSessionId() {
		return this.sessionId;
	}

	/**
	 * Load consent from cookie.
	 */
	loadConsent() {
		const consentCookie = this.getCookie( this.CONSENT_COOKIE_NAME );
		if ( consentCookie ) {
			try {
				this.consentData = JSON.parse(
					decodeURIComponent( consentCookie )
				);
			} catch ( e ) {
				this.consentData = null;
			}
		}
	}

	/**
	 * Save consent preferences
	 *
	 * @param {Object} preferences - { essential: true, functional: false, analytics: true, marketing: false }
	 * @param {string} action      - 'accepted', 'declined', 'partially_accepted', or 'custom'
	 */
	saveConsent( preferences, action = 'custom' ) {
		// Determine the actual action based on preferences
		const actualAction = this.determineAction( preferences, action );

		// Capture previous state BEFORE overwriting for the DB-save dedup check.
		const previousPreferences = this.consentData
			? JSON.stringify( this.consentData.preferences )
			: null;
		const previousAction = this.consentData
			? this.consentData.action
			: null;
		const prefsUnchanged =
			previousPreferences !== null &&
			previousPreferences === JSON.stringify( preferences ) &&
			previousAction === actualAction;

		const consentData = {
			preferences,
			action: actualAction,
			timestamp: new Date().toISOString(),
		};

		this.consentData = consentData;

		// Always renew the cookie on every explicit user action so it never expires
		// silently and the banner stays hidden on the next page load.
		const consentDuration = this.getConsentDuration();
		const cookieValue = encodeURIComponent( JSON.stringify( consentData ) );
		this.setCookie(
			this.CONSENT_COOKIE_NAME,
			cookieValue,
			consentDuration
		);

		// Only write to database when preferences actually changed.
		if ( ! prefsUnchanged ) {
			this.saveToDatabase( preferences, actualAction );
		}

		// Delete cookies for declined categories
		this.deleteDeclinedCookies( preferences );

		// Apply consent immediately
		this.applyConsent();

		// Update Google Consent Mode (if enabled)
		this.updateGoogleConsent( preferences );

		// Update WP Consent API (if available)
		this.updateWpConsentApi( preferences );

		// Always fire the consent change event so the banner hides regardless of dedup.
		setTimeout( () => {
			this.triggerConsentChange( consentData );
		}, 0 );

		return consentData;
	}

	/**
	 * Update Google Consent Mode v2 state
	 *
	 * Critical Fix #2: GTM dataLayer event integration
	 * Critical Fix #3: GPC detection in JavaScript
	 *
	 * @param {Object} preferences - User consent preferences
	 */
	updateGoogleConsent( preferences ) {
		// Check if Google Consent Mode is enabled
		if (
			! window.surecookiePublicSettings?.gcm_enabled ||
			typeof window.gtag !== 'function'
		) {
			return;
		}

		// Build consent state object with all 7 parameters (Consent Mode v2).
		const consentState = {
			ad_storage: preferences.marketing ? 'granted' : 'denied',
			ad_user_data: preferences.marketing ? 'granted' : 'denied',
			ad_personalization: preferences.marketing ? 'granted' : 'denied',
			personalization_storage: preferences.marketing
				? 'granted'
				: 'denied',
			analytics_storage: preferences.analytics ? 'granted' : 'denied',
			functionality_storage: preferences.functional
				? 'granted'
				: 'denied',
			security_storage: 'granted', // Always granted (essential)
		};

		// Update consent via gtag API
		window.gtag( 'consent', 'update', consentState );

		// Critical Fix #2: Push event to GTM dataLayer for triggers
		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push( {
			event: 'surecookie_consent_updated',
			consentState,
			surecookiePreferences: preferences,
		} );

		// Dispatch custom event for developers
		window.dispatchEvent(
			new CustomEvent( 'surecookie_gcm_updated', {
				detail: { consentState, preferences, timestamp: Date.now() },
			} )
		);
	}

	/**
	 * Update WP Consent API consent state.
	 *
	 * Bridges SureCookie preferences to the WP Consent API JS layer
	 * so other WP Consent API-aware plugins receive real-time updates.
	 *
	 * Category mapping: essential→functional, functional→preferences,
	 * analytics→statistics, marketing→marketing.
	 *
	 * @param {Object} preferences - User consent preferences
	 */
	updateWpConsentApi( preferences ) {
		if ( typeof window.wp_set_consent !== 'function' ) {
			return;
		}

		try {
			// Use the PHP-localized category map (single source of truth)
			// with a hardcoded fallback for safety.
			const categoryMap = window.surecookiePublicSettings
				?.wpConsentCategoryMap || {
				essential: 'functional',
				functional: 'preferences',
				analytics: 'statistics',
				marketing: 'marketing',
			};

			// Track which WP Consent API types have already been set
			// so custom categories don't overwrite explicit mappings.
			const setTypes = new Set();

			// Sync all categories present in the map (default + custom).
			Object.entries( categoryMap ).forEach(
				( [ surecookieCat, wpType ] ) => {
					if ( ! ( surecookieCat in preferences ) ) {
						return;
					}
					// Essential is always allowed regardless of preference.
					const value =
						surecookieCat === 'essential'
							? 'allow'
							: preferences[ surecookieCat ]
								? 'allow'
								: 'deny';

					// Only set each WP type once — first mapped category wins.
					// This prevents a custom category from overwriting an
					// explicit mapping (e.g., marketing).
					if ( ! setTypes.has( wpType ) ) {
						window.wp_set_consent( wpType, value );
						setTypes.add( wpType );
					}
				}
			);

			// Sync any remaining preference keys not in the map.
			// Each is individually mapped to 'marketing' (WP Consent API default).
			Object.keys( preferences ).forEach( ( cat ) => {
				if ( categoryMap[ cat ] ) {
					return;
				}
				const wpType = 'marketing';
				const value = preferences[ cat ] ? 'allow' : 'deny';
				// Only set if marketing wasn't already explicitly mapped.
				if ( ! setTypes.has( wpType ) ) {
					window.wp_set_consent( wpType, value );
					setTypes.add( wpType );
				}
			} );
		} catch ( error ) {
			// eslint-disable-next-line no-console
			console.error( 'SureCookie: WP Consent API sync failed', error );
		}
	}

	/**
	 * Check if Global Privacy Control (GPC) is enabled
	 *
	 * Critical Fix #3: GPC support for CCPA compliance
	 *
	 * @return {boolean} True if GPC signal detected
	 */
	hasGlobalPrivacyControl() {
		return navigator.globalPrivacyControl === true;
	}

	/**
	 * Get consent duration from WordPress settings
	 *
	 * @return {number} Consent duration in days
	 */
	getConsentDuration() {
		// Try to get the duration from the public settings if available
		if (
			window.surecookiePublicSettings &&
			typeof window.surecookiePublicSettings.consent_duration_days !==
				'undefined'
		) {
			const duration = parseInt(
				window.surecookiePublicSettings.consent_duration_days,
				10
			);
			if ( ! isNaN( duration ) && duration >= 1 && duration <= 3650 ) {
				return duration;
			}
		}

		// Fallback to default 365 days
		return 365;
	}

	/**
	 * Save consent to database via AJAX
	 *
	 * @param {Object} preferences - User preferences
	 * @param {string} action      - Action type
	 */
	saveToDatabase( preferences, action ) {
		// Check if consent logging is enabled
		if (
			! window.surecookiePublicSettings ||
			! window.surecookiePublicSettings.consent_logging_enabled
		) {
			// Consent logging is disabled, don't send to database
			return;
		}

		// Submit to API (duplicate check already done in saveConsent)
		updateConsentLogAPI( preferences, action, this.sessionId )
			.then( ( response ) => {
				if ( ! response.success ) {
					throw response;
				}
			} )
			.catch( ( error ) => {
				// The server rejects 'accepted' when Accept All is globally or
				// regionally disabled (defense-in-depth). A legitimate user flow
				// never reaches this path, so we silently drop; only surface a
				// hint in development builds to aid debugging.
				if (
					typeof process !== 'undefined' &&
					process.env?.NODE_ENV !== 'production' &&
					error?.code === 'surecookie_accept_all_disabled'
				) {
					// eslint-disable-next-line no-console
					console.warn(
						'[surecookie] accepted action rejected by server — accept_all is disabled'
					);
				}
			} );
	}

	/**
	 * Get current consent status
	 *
	 * @return {Object|null} Current consent data or null if not set
	 */
	getConsent() {
		return this.consentData;
	}

	/**
	 * Check if user has given consent
	 *
	 * @return {boolean} True if consent has been given
	 */
	hasConsent() {
		return this.consentData !== null;
	}

	/**
	 * Check if specific category is allowed
	 *
	 * @param {string} category - 'essential', 'functional', 'analytics', 'marketing'
	 * @return {boolean} True if category is allowed
	 */
	isAllowed( category ) {
		const consentModel =
			window.surecookiePublicSettings?.consent_model || 'opt-in';

		if ( ! this.consentData ) {
			// If opt-out model, allow everything by default until user explicitly declines.
			if ( consentModel === 'opt-out' ) {
				return true;
			}
			// No consent given yet - block everything except essential
			return category === 'essential';
		}

		return this.consentData.preferences[ category ] === true;
	}

	/**
	 * Accept all cookies
	 *
	 * @param {Array} categories - Array of cookie categories
	 * @return {Object} Consent data
	 */
	acceptAll( categories ) {
		const preferences = {};
		categories.forEach( ( cat ) => {
			preferences[ cat.id ] = true;
		} );
		return this.saveConsent( preferences, 'accepted' );
	}

	/**
	 * Decline all non-essential cookies
	 *
	 * @param {Array} categories - Array of cookie categories
	 * @return {Object} Consent data
	 */
	declineAll( categories ) {
		const preferences = {};
		categories.forEach( ( cat ) => {
			// Only accept essential cookies, decline all others
			if ( cat.id === 'essential' ) {
				preferences[ cat.id ] = true;
			} else {
				preferences[ cat.id ] = false;
			}
		} );
		return this.saveConsent( preferences, 'declined' );
	}

	/**
	 * Save custom preferences
	 *
	 * @param {Object} preferences - User consent preferences
	 * @return {Object} Consent data
	 */
	saveCustomPreferences( preferences ) {
		return this.saveConsent( preferences, 'partially_accepted' );
	}

	/**
	 * Clear consent (for testing/reset)
	 */
	clearConsent() {
		this.deleteCookie( this.CONSENT_COOKIE_NAME );
		this.consentData = null;
		this.triggerConsentChange( null );
	}

	/**
	 * Apply consent by blocking/unblocking scripts and iframes
	 */
	applyConsent() {
		const consentModel =
			window.surecookiePublicSettings?.consent_model || 'opt-in';

		// Size collapsed placeholders before any restore so embed/object
		// don't overflow flex parents that size to child content.
		this.reflowCollapsedPlaceholders();

		// If no consent data and it's opt-in, show placeholders and keep scripts blocked.
		if ( ! this.consentData && consentModel !== 'opt-out' ) {
			this.showPendingPlaceholders();
			return;
		}

		// Find all blocked scripts with data-consent attribute (legacy).
		const legacyScripts = document.querySelectorAll(
			'script[data-consent]'
		);

		legacyScripts.forEach( ( script ) => {
			const requiredConsent = script.getAttribute( 'data-consent' );

			if ( this.isAllowed( requiredConsent ) ) {
				this.executeScript( script );
			}
		} );

		// Find all blocked scripts with data-surecookie-category attribute.
		const blockedScripts = document.querySelectorAll(
			'script[type="text/plain"][data-surecookie-category]'
		);

		blockedScripts.forEach( ( script ) => {
			const category = script.getAttribute( 'data-surecookie-category' );

			if ( this.isAllowed( category ) ) {
				this.executeBlockedScript( script );
			}
		} );

		// Find all blocked iframes / embeds (both use data-surecookie-src).
		const blockedSrcElements = document.querySelectorAll(
			'iframe[data-surecookie-src], embed[data-surecookie-src]'
		);

		blockedSrcElements.forEach( ( el ) => {
			const category = el.getAttribute( 'data-surecookie-category' );

			if ( this.isAllowed( category ) ) {
				this.loadBlockedSrcElement( el );
			}
		} );

		// Find all blocked <object> tags (use data-surecookie-data since their
		// resource attribute is `data=`, distinct from `src=`).
		const blockedObjects = document.querySelectorAll(
			'object[data-surecookie-data]'
		);

		blockedObjects.forEach( ( obj ) => {
			const category = obj.getAttribute( 'data-surecookie-category' );

			if ( this.isAllowed( category ) ) {
				this.loadBlockedObject( obj );
			}
		} );

		// Show placeholders for categories still not consented.
		this.showPendingPlaceholders();

		// Trigger event for third-party integrations
		window.dispatchEvent(
			new CustomEvent( 'surecookie_applied', {
				detail: this.consentData,
			} )
		);
	}

	/**
	 * Watch for blocked scripts and iframes added dynamically after page load.
	 * Unblocks any newly added node — and any descendant inside injected HTML
	 * fragments — whose consent category is already allowed. Covers both the
	 * internal `data-surecookie-*` channel and the legacy `data-consent` channel.
	 *
	 * @since x.x.x
	 */
	startDynamicObserver() {
		if ( this.dynamicObserver ) {
			return;
		}

		const CANDIDATE_SELECTOR =
			'script[data-surecookie-category], script[data-consent], iframe[data-surecookie-src], embed[data-surecookie-src], object[data-surecookie-data]';

		const handleNode = ( el ) => {
			if ( el.nodeType !== 1 /* Node.ELEMENT_NODE */ ) {
				return;
			}

			// Internal channel: script blocked by PHP blocker.
			if (
				el.tagName === 'SCRIPT' &&
				el.getAttribute( 'type' )?.toLowerCase() === 'text/plain' &&
				el.hasAttribute( 'data-surecookie-category' )
			) {
				if (
					this.isAllowed(
						el.getAttribute( 'data-surecookie-category' )
					)
				) {
					this.executeBlockedScript( el );
				}
				return;
			}

			// Legacy channel: script tagged with data-consent by page author.
			if (
				el.tagName === 'SCRIPT' &&
				el.hasAttribute( 'data-consent' )
			) {
				if ( this.isAllowed( el.getAttribute( 'data-consent' ) ) ) {
					this.executeScript( el );
				}
				return;
			}

			// Blocked iframe / embed added dynamically (both use data-surecookie-src).
			if (
				( el.tagName === 'IFRAME' || el.tagName === 'EMBED' ) &&
				el.hasAttribute( 'data-surecookie-src' ) &&
				this.isAllowed( el.getAttribute( 'data-surecookie-category' ) )
			) {
				this.loadBlockedSrcElement( el );
				return;
			}

			// Blocked <object> added dynamically.
			if (
				el.tagName === 'OBJECT' &&
				el.hasAttribute( 'data-surecookie-data' ) &&
				this.isAllowed( el.getAttribute( 'data-surecookie-category' ) )
			) {
				this.loadBlockedObject( el );
			}
		};

		this.dynamicObserver = new MutationObserver( ( mutations ) => {
			for ( const mutation of mutations ) {
				for ( const node of mutation.addedNodes ) {
					if ( node.nodeType !== 1 ) {
						continue;
					}
					// Size any placeholder added via AJAX/lazy-load before
					// handleNode restores its inner element, so the same
					// flex-collapse bug the initial page load guards against
					// doesn't resurface on late-loaded blocks.
					if (
						node.classList?.contains( 'surecookie-placeholder' )
					) {
						this.reflowCollapsedPlaceholders(
							node.parentNode || document
						);
					} else {
						this.reflowCollapsedPlaceholders( node );
					}
					handleNode( node );
					// Walk descendants — fragment injections only report the
					// outermost element in addedNodes.
					node.querySelectorAll?.( CANDIDATE_SELECTOR )?.forEach(
						handleNode
					);
				}
			}

			if ( this.hasConsent() && this.areAllCategoriesAllowed() ) {
				this.stopDynamicObserver();
			}
		} );

		this.dynamicObserver.observe( document.documentElement, {
			childList: true,
			subtree: true,
		} );

		window.addEventListener( 'pagehide', () => this.stopDynamicObserver(), {
			once: true,
		} );
	}

	/**
	 * Disconnect the dynamic observer, if active.
	 *
	 * @since x.x.x
	 */
	stopDynamicObserver() {
		if ( this.dynamicObserver ) {
			this.dynamicObserver.disconnect();
			this.dynamicObserver = null;
		}
	}

	/**
	 * Whether every configured cookie category is currently allowed.
	 *
	 * @since x.x.x
	 * @return {boolean} True when every configured category is currently allowed.
	 */
	areAllCategoriesAllowed() {
		const categories =
			window.surecookiePublicSettings?.cookie_categories || {};
		const ids = Object.values( categories ).map( ( cat ) => cat.id );
		if ( ids.length === 0 ) {
			return false;
		}
		return ids.every( ( id ) => this.isAllowed( id ) );
	}

	/**
	 * Load a blocked <iframe> or <embed> by restoring its src attribute.
	 * Both tag types use `data-surecookie-src` because their resource
	 * attribute is `src=`.
	 *
	 * @param {HTMLIFrameElement|HTMLEmbedElement} el - Blocked iframe/embed element
	 */
	loadBlockedSrcElement( el ) {
		const src = el.getAttribute( 'data-surecookie-src' );

		if ( ! src ) {
			return;
		}

		// Restore src attribute.
		el.setAttribute( 'src', src );

		// Show element.
		el.style.display = '';

		// Remove data attributes.
		el.removeAttribute( 'data-surecookie-src' );
		el.removeAttribute( 'data-surecookie-name' );
		el.removeAttribute( 'data-surecookie-category' );

		// Mark placeholder as loaded.
		const placeholder = el.closest( '.surecookie-placeholder' );
		if ( placeholder ) {
			placeholder.classList.add( 'surecookie-loaded' );
		}
	}

	/**
	 * Load a blocked <object> by restoring its data attribute and any
	 * neutralized <param> children. Because browsers often don't refetch an
	 * <object> when its `data` attribute is set mid-life, we clone-and-replace
	 * the node so the new one triggers a fresh load.
	 *
	 * @param {HTMLObjectElement} obj - Blocked object element
	 */
	loadBlockedObject( obj ) {
		const data = obj.getAttribute( 'data-surecookie-data' );

		if ( ! data ) {
			return;
		}

		// Restore neutralized <param name="movie|src|url"> children first so
		// the clone we build below carries the correct markup.
		obj.querySelectorAll( 'param[data-surecookie-param-name]' ).forEach(
			( param ) => {
				const originalName = param.getAttribute(
					'data-surecookie-param-name'
				);
				if ( originalName ) {
					param.setAttribute( 'name', originalName );
					param.removeAttribute( 'data-surecookie-param-name' );
				}
			}
		);

		// Restore the `data` attribute and clean up surecookie metadata.
		obj.setAttribute( 'data', data );
		obj.removeAttribute( 'data-surecookie-data' );
		obj.removeAttribute( 'data-surecookie-name' );
		obj.removeAttribute( 'data-surecookie-category' );
		obj.style.display = '';

		// Clone-replace to force the browser to (re)fetch the resource.
		const clone = obj.cloneNode( true );
		obj.parentNode?.replaceChild( clone, obj );

		// Mark placeholder as loaded.
		const placeholder = clone.closest( '.surecookie-placeholder' );
		if ( placeholder ) {
			placeholder.classList.add( 'surecookie-loaded' );
		}
	}

	/**
	 * Mark placeholders that have not been loaded as pending so their overlay becomes visible.
	 */
	showPendingPlaceholders() {
		document
			.querySelectorAll(
				'.surecookie-placeholder:not(.surecookie-loaded)'
			)
			.forEach( ( el ) => {
				el.classList.add( 'surecookie-pending' );
			} );
	}

	/**
	 * Promote placeholders whose parent collapses to 0 height (e.g. flex
	 * page-builder blocks that rely on the original tag's class for size)
	 * to an in-flow aspect-ratio box. No-op when the parent is already sized
	 * (preserves the absolute overlay for WordPress's `::before`-padded
	 * embed wrappers). Idempotent via `.surecookie-reflowed`.
	 *
	 * @param {Document|Element} [root=document] Optional subtree to scope the reflow to.
	 * @since x.x.x
	 */
	reflowCollapsedPlaceholders( root = document ) {
		const placeholders = root.querySelectorAll?.(
			'.surecookie-placeholder:not(.surecookie-reflowed)'
		);
		if ( ! placeholders || placeholders.length === 0 ) {
			return;
		}

		// Read-pass: collect targets + their sizes. Skip placeholders whose
		// parent is inside `display:none` (offsetParent is null) — measuring
		// them gives a misleading 0 that would lock in wrong dimensions for
		// when the container later becomes visible.
		const targets = [];
		placeholders.forEach( ( ph ) => {
			const parent = ph.parentElement;
			if ( ! parent || parent.offsetParent === null ) {
				return;
			}
			if ( parent.getBoundingClientRect().height > 0 ) {
				return;
			}
			const w = parseInt(
				ph.getAttribute( 'data-surecookie-width' ) || '0',
				10
			);
			const h = parseInt(
				ph.getAttribute( 'data-surecookie-height' ) || '0',
				10
			);
			if (
				! Number.isFinite( w ) ||
				! Number.isFinite( h ) ||
				w <= 0 ||
				h <= 0
			) {
				return;
			}
			targets.push( { ph, w, h } );
		} );

		// Write-pass: inline styles beat the class-based `position:absolute`
		// + `height:100%` defaults.
		targets.forEach( ( { ph, w, h } ) => {
			ph.style.position = 'relative';
			ph.style.width = '100%';
			ph.style.maxWidth = w + 'px';
			ph.style.height = 'auto';
			ph.style.aspectRatio = w + ' / ' + h;
			ph.classList.add( 'surecookie-reflowed' );
		} );
	}

	/**
	 * Handle placeholder button click to accept category and load content.
	 *
	 * @param {string} category - The category to accept
	 */
	acceptCategoryFromPlaceholder( category ) {
		if ( ! category ) {
			return;
		}

		// Build full preferences with all categories so logs capture the complete state.
		const allCategories =
			window.surecookiePublicSettings?.cookie_categories || {};
		const currentPreferences = this.consentData?.preferences || {};
		const consentModel =
			window.surecookiePublicSettings?.consent_model || 'opt-in';

		const newPreferences = {};
		let action = 'partially_accepted';

		// CCPA (opt-out): accepting any content blocker overlay means accept all cookies.
		if ( consentModel === 'opt-out' ) {
			Object.values( allCategories ).forEach( ( cat ) => {
				newPreferences[ cat.id ] = true;
			} );
			action = 'accepted';
		} else {
			Object.values( allCategories ).forEach( ( cat ) => {
				if ( cat.id === 'essential' || cat.id === category ) {
					newPreferences[ cat.id ] = true;
				} else {
					// Preserve existing preference or default to false.
					newPreferences[ cat.id ] =
						currentPreferences[ cat.id ] || false;
				}
			} );
		}

		// Update localStorage so PreferencesModal reflects the correct toggle state.
		localStorage.setItem(
			'surecookie_preferences',
			JSON.stringify( newPreferences )
		);

		// Save consent with updated preferences.
		this.saveConsent( newPreferences, action );
	}

	/**
	 * Execute a blocked script (legacy data-consent attribute)
	 *
	 * @param {Element} blockedScript - The blocked script element
	 */
	executeScript( blockedScript ) {
		// Get category for potential future use
		// const category = blockedScript.getAttribute( 'data-consent' );

		const newScript = document.createElement( 'script' );

		// Copy all attributes except data-consent and type (type handled below)
		Array.from( blockedScript.attributes ).forEach( ( attr ) => {
			if ( attr.name !== 'data-consent' && attr.name !== 'type' ) {
				newScript.setAttribute( attr.name, attr.value );
			}
		} );

		// Copy inline script content if present
		if ( blockedScript.textContent ) {
			newScript.textContent = blockedScript.textContent;
		}

		// Restore the allowlisted original type when the page author tagged
		// the script with `data-original-type` per the public spec
		// (brainstormforce/surecookie#175). Falls back to the browser's
		// default (classic `text/javascript`) when absent, `"none"`, or
		// an unknown type.
		const originalType = resolveOriginalScriptType(
			blockedScript,
			LEGACY_ORIGINAL_TYPE_ATTR
		);
		if ( originalType !== null ) {
			newScript.setAttribute( 'type', originalType );
		}

		// Replace the blocked script
		blockedScript.parentNode.replaceChild( newScript, blockedScript );
	}

	/**
	 * Execute a blocked script (data-surecookie-* attributes)
	 *
	 * @param {Element} blockedScript - The blocked script element
	 */
	executeBlockedScript( blockedScript ) {
		const newScript = document.createElement( 'script' );

		// Copy attributes except blocking-related ones
		Array.from( blockedScript.attributes ).forEach( ( attr ) => {
			if (
				attr.name !== 'type' &&
				! attr.name.startsWith( 'data-surecookie' )
			) {
				newScript.setAttribute( attr.name, attr.value );
			}
		} );

		// Restore the allowlisted original type from the SureCookie-internal
		// attribute written by the PHP blocker (preserves `module`,
		// `importmap`, and other known script types). Absent / `"none"` /
		// unknown → no `type` attribute; browser uses its default.
		const originalType = resolveOriginalScriptType(
			blockedScript,
			SURECOOKIE_ORIGINAL_TYPE_ATTR
		);
		if ( originalType !== null ) {
			newScript.setAttribute( 'type', originalType );
		}

		// Restore src from data attribute or copy inline content
		const src = blockedScript.getAttribute( 'data-surecookie-src' );

		if ( src ) {
			newScript.src = src;
		} else if ( blockedScript.textContent ) {
			newScript.textContent = blockedScript.textContent;
		}

		// Replace the blocked script
		blockedScript.parentNode.replaceChild( newScript, blockedScript );
	}

	/**
	 * Trigger consent change event
	 *
	 * @param {Object} consentData - The consent data to broadcast
	 */
	triggerConsentChange( consentData ) {
		window.dispatchEvent(
			new CustomEvent( 'surecookie_changed', {
				detail: consentData,
			} )
		);
	}

	/**
	 * Set a cookie with security flags.
	 *
	 * @param {string} name  - Cookie name
	 * @param {string} value - Cookie value
	 * @param {number} days  - Expiration in days
	 */
	setCookie( name, value, days ) {
		const expires = new Date();
		expires.setTime( expires.getTime() + days * 24 * 60 * 60 * 1000 );

		// Build cookie string with security flags.
		// Note: HttpOnly flag can only be set by server via Set-Cookie header.
		// Secure flag applied when site uses HTTPS.
		let cookieString = `${ name }=${ value };expires=${ expires.toUTCString() };path=/;SameSite=Lax`;

		// Add Secure flag if site uses HTTPS
		if ( window.location.protocol === 'https:' ) {
			cookieString += ';Secure';
		}

		document.cookie = cookieString;
	}

	getCookie( name ) {
		const nameEQ = name + '=';
		const ca = document.cookie.split( ';' );
		for ( let i = 0; i < ca.length; i++ ) {
			let c = ca[ i ];
			while ( c.charAt( 0 ) === ' ' ) {
				c = c.substring( 1, c.length );
			}
			if ( c.indexOf( nameEQ ) === 0 ) {
				return c.substring( nameEQ.length, c.length );
			}
		}
		return null;
	}

	deleteCookie( name ) {
		document.cookie = `${ name }=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
	}

	/**
	 * Delete cookies for categories that are not allowed.
	 *
	 * @param {Object} preferences - User preferences.
	 */
	deleteDeclinedCookies( preferences ) {
		const customCookies = window.surecookiePublicSettings?.custom_cookies;
		if ( ! customCookies ) {
			return;
		}

		const cookiesList = Array.isArray( customCookies )
			? customCookies
			: Object.values( customCookies );

		Object.keys( preferences ).forEach( ( categoryId ) => {
			if ( ! preferences[ categoryId ] && categoryId !== 'essential' ) {
				// Deactivate cookies in this category
				const cookiesToDelete = cookiesList.filter(
					( c ) => c.category === categoryId
				);
				cookiesToDelete.forEach( ( cookie ) => {
					this.deleteCookie( cookie.name );
				} );
			}
		} );
	}

	/**
	 * Get consent summary for display
	 */
	getConsentSummary() {
		if ( ! this.consentData ) {
			return 'No consent given';
		}

		const { action, timestamp, preferences } = this.consentData;
		const allowed = Object.keys( preferences ).filter(
			( key ) => preferences[ key ]
		);

		return {
			action,
			timestamp,
			allowed,
			preferences,
		};
	}

	/**
	 * Determine action type based on preferences
	 *
	 * @param {Object} preferences     - User's consent preferences
	 * @param {string} suggestedAction - Suggested action from user interaction
	 * @return {string} - 'accepted', 'declined', 'partially_accepted', or 'custom'
	 */
	determineAction( preferences, suggestedAction ) {
		// If suggested action is one of the explicit actions, use it directly
		if (
			suggestedAction === 'accepted' ||
			suggestedAction === 'declined' ||
			suggestedAction === 'partially_accepted' ||
			suggestedAction === 'custom'
		) {
			return suggestedAction;
		}

		const categoryValues = Object.values( preferences );

		// All categories accepted
		const allTrue = categoryValues.every( ( val ) => val === true );
		if ( allTrue ) {
			return 'accepted';
		}

		// All declined (only essential)
		const allFalse = categoryValues.every( ( val ) => val === false );
		const onlyEssential = Object.keys( preferences ).every( ( key ) => {
			// Check if this is an essential cookie category
			return key === 'essential'
				? preferences[ key ] === true
				: preferences[ key ] === false;
		} );

		if ( allFalse || onlyEssential ) {
			return 'declined';
		}

		// Some accepted, some declined = partially accepted
		return 'partially_accepted';
	}

	/**
	 * Initialize consent state on page load.
	 *
	 * Applies consent, syncs returning visitors to GCM/WP Consent API,
	 * and enforces GPC (Global Privacy Control) if detected.
	 */
	initOnLoad() {
		this.applyConsent();

		// Sync Google Consent Mode and WP Consent API for returning visitors.
		const consent = this.getConsent();
		if ( consent ) {
			this.updateGoogleConsent( consent.preferences );
			this.updateWpConsentApi( consent.preferences );
		}

		// Critical Fix #3: GPC support — auto-deny non-essential if enabled.
		if ( this.hasGlobalPrivacyControl() ) {
			const gpcPreferences = {
				essential: true,
				functional: false,
				analytics: false,
				marketing: false,
			};
			this.updateGoogleConsent( gpcPreferences );
			this.updateWpConsentApi( gpcPreferences );
		}

		this.startDynamicObserver();
	}
}

// Create global instance
if ( typeof window !== 'undefined' ) {
	window.surecookieManager = new ConsentManager();

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', () => {
			window.surecookieManager.initOnLoad();
		} );
	} else {
		window.surecookieManager.initOnLoad();
	}

	// Handle placeholder button clicks for content blocking.
	document.addEventListener( 'click', ( event ) => {
		const button = event.target.closest( '.surecookie-placeholder-button' );
		if ( button ) {
			const category = button.getAttribute( 'data-surecookie-category' );
			if ( category ) {
				window.surecookieManager.acceptCategoryFromPlaceholder(
					category
				);
			}
		}
	} );
}

export default ConsentManager;
