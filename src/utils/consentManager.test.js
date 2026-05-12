/**
 * Tests for ConsentManager script-unblock behavior.
 *
 * Covers the two script-execution paths:
 *
 *   1. `executeScript` — the LEGACY `data-consent` channel. Page authors mark
 *      scripts `<script data-consent="..." data-original-type="...">` per the
 *      public contract in brainstormforce/surecookie#175.
 *
 *   2. `executeBlockedScript` — the INTERNAL `data-surecookie-*` channel.
 *      Scripts are auto-rewritten by the PHP blocker into
 *      `<script data-surecookie-category="..." data-surecookie-original-type="...">`.
 *
 * Both paths share the allowlist, sentinel, and `resolveOriginalScriptType`
 * helper — only the attribute name differs.
 */

// The module imports from an aliased path (`@/public/services/apis`).
// We mark it virtual because Jest runs without the webpack alias resolver.
jest.mock(
	'@/public/services/apis',
	() => ( { updateConsentLogAPI: jest.fn() } ),
	{ virtual: true }
);

// eslint-disable-next-line import/first
import ConsentManagerDefault, {
	LEGACY_ORIGINAL_TYPE_ATTR,
	SURECOOKIE_ORIGINAL_TYPE_ATTR,
	ORIGINAL_TYPE_NONE,
} from './consentManager';

// Re-import to grab the non-default helper via require (so both default and
// named consumers work even if the module shape shifts).
// eslint-disable-next-line global-require
const { default: _ConsentManager } = require( './consentManager' );

/**
 * Build a blocked `<script>` element with the given attributes.
 *
 * @param {Object.<string, string>} attrs  Attributes to set.
 * @param {string}                  [body] Inline body text.
 * @return {HTMLScriptElement} The created `<script>` appended to `<body>`.
 */
function makeBlockedScript( attrs, body ) {
	const el = document.createElement( 'script' );
	Object.entries( attrs ).forEach( ( [ k, v ] ) => el.setAttribute( k, v ) );
	if ( body ) {
		el.textContent = body;
	}
	document.body.appendChild( el );
	return el;
}

/**
 * Instantiate the ConsentManager without triggering its network-y side
 * effects. We stub the cookie/session helpers so the constructor returns
 * a working instance.
 */
function makeManager() {
	const instance = Object.create( _ConsentManager.prototype );
	instance.CONSENT_COOKIE_NAME = 'surecookie_user_consent';
	instance.SESSION_COOKIE_NAME = 'surecookie_session_id';
	instance.CONSENT_COOKIE_EXPIRY = 365;
	instance.SESSION_COOKIE_EXPIRY = 365;
	instance.consentData = null;
	instance.sessionId = 'test-session';
	return instance;
}

afterEach( () => {
	document.body.innerHTML = '';
} );

// ---------------------------------------------------------------------------
// Attribute + sentinel exports
// ---------------------------------------------------------------------------

describe( 'exported constants', () => {
	test( 'LEGACY_ORIGINAL_TYPE_ATTR honors the public spec in issue #175', () => {
		// The legacy `data-consent` channel is a public contract authored
		// by page developers and third-party integrations. The attribute
		// name is defined in brainstormforce/surecookie#175 and must not
		// change without a migration path.
		expect( LEGACY_ORIGINAL_TYPE_ATTR ).toBe( 'data-original-type' );
	} );

	test( 'SURECOOKIE_ORIGINAL_TYPE_ATTR matches the PHP blocker', () => {
		// Keep in lock-step with `Blocker::modify_script_tag()` in
		// inc/modules/script-blocking/blocker.php — the only writer of
		// this internal attribute.
		expect( SURECOOKIE_ORIGINAL_TYPE_ATTR ).toBe(
			'data-surecookie-original-type'
		);
	} );

	test( 'ORIGINAL_TYPE_NONE uses the sentinel the PHP blocker writes', () => {
		expect( ORIGINAL_TYPE_NONE ).toBe( 'none' );
	} );
} );

// ---------------------------------------------------------------------------
// executeScript (legacy data-consent path)
// ---------------------------------------------------------------------------

describe( 'executeScript (legacy data-consent path)', () => {
	// This path reads `data-original-type` — the attribute name defined in
	// brainstormforce/surecookie#175, authored by page developers and
	// third-party integrations (NOT by this plugin's PHP).

	test( 'restores an allowlisted original type such as "module"', () => {
		const blocked = makeBlockedScript( {
			'data-consent': 'necessary',
			type: 'text/plain',
			'data-original-type': 'module',
		} );

		makeManager().executeScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.getAttribute( 'type' ) ).toBe( 'module' );
		expect( replaced.hasAttribute( 'data-consent' ) ).toBe( false );
	} );

	test( 'restores "importmap" so import maps keep working', () => {
		const blocked = makeBlockedScript(
			{
				'data-consent': 'necessary',
				type: 'text/plain',
				'data-original-type': 'importmap',
			},
			'{"imports":{}}'
		);

		makeManager().executeScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.getAttribute( 'type' ) ).toBe( 'importmap' );
		expect( replaced.textContent ).toBe( '{"imports":{}}' );
	} );

	test( 'omits type when original was the "none" sentinel', () => {
		const blocked = makeBlockedScript( {
			'data-consent': 'analytics',
			type: 'text/plain',
			'data-original-type': 'none',
		} );

		makeManager().executeScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.hasAttribute( 'type' ) ).toBe( false );
	} );

	test( 'omits type when the attribute is missing entirely', () => {
		// Per the spec in issue #175: scripts without `data-original-type`
		// should unblock without any `type` attribute so the browser uses
		// its default (classic `text/javascript`).
		const blocked = makeBlockedScript( {
			'data-consent': 'necessary',
			type: 'text/plain',
		} );

		makeManager().executeScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.hasAttribute( 'type' ) ).toBe( false );
	} );

	test( 'omits type when the original value is NOT allowlisted', () => {
		const blocked = makeBlockedScript( {
			'data-consent': 'necessary',
			type: 'text/plain',
			'data-original-type': 'javascript:alert(1)',
		} );

		makeManager().executeScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.hasAttribute( 'type' ) ).toBe( false );
	} );

	test( 'does not copy `type="text/plain"` onto the unblocked script', () => {
		// The blocker rewrites the `type` to `text/plain` to prevent
		// execution. When unblocked the clone must drop the `text/plain`
		// placeholder, not preserve it.
		const blocked = makeBlockedScript( {
			'data-consent': 'necessary',
			type: 'text/plain',
			'data-original-type': 'text/javascript',
		} );

		makeManager().executeScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.getAttribute( 'type' ) ).toBe( 'text/javascript' );
		expect( replaced.getAttribute( 'type' ) ).not.toBe( 'text/plain' );
	} );

	test( 'does NOT read the SureCookie-internal attribute by mistake', () => {
		// Channel isolation guard: the LEGACY executor must ONLY consult
		// `data-original-type` (per issue #175). If a page also carries the
		// internal `data-surecookie-original-type` (unlikely but possible),
		// the legacy executor must ignore it — each channel has its own
		// attribute by design.
		const blocked = makeBlockedScript( {
			'data-consent': 'necessary',
			type: 'text/plain',
			// Intentionally only set the SureCookie-internal attribute:
			'data-surecookie-original-type': 'module',
		} );

		makeManager().executeScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.hasAttribute( 'type' ) ).toBe( false );
	} );
} );

// ---------------------------------------------------------------------------
// executeBlockedScript (newer data-surecookie-* path)
// ---------------------------------------------------------------------------

describe( 'executeBlockedScript (data-surecookie-* path)', () => {
	test( 'restores an allowlisted original type and reinstates src from data attribute', () => {
		const blocked = makeBlockedScript( {
			type: 'text/plain',
			'data-surecookie-category': 'analytics',
			'data-surecookie-original-type': 'module',
			'data-surecookie-src': 'https://example.test/tracker.mjs',
		} );

		makeManager().executeBlockedScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.getAttribute( 'type' ) ).toBe( 'module' );
		expect( replaced.getAttribute( 'src' ) ).toBe(
			'https://example.test/tracker.mjs'
		);
		expect( replaced.hasAttribute( 'data-surecookie-category' ) ).toBe(
			false
		);
		expect( replaced.hasAttribute( 'data-surecookie-src' ) ).toBe( false );
	} );

	test( 'omits type when sentinel is "none"', () => {
		// Use an innocuous expression; JSDOM actually executes the replaced
		// `<script>` and `@wordpress/jest-console` would fail the test on a
		// real `console.log` call.
		const inlineBody = 'window.__srcookieTestOk = true;';
		const blocked = makeBlockedScript(
			{
				type: 'text/plain',
				'data-surecookie-category': 'necessary',
				'data-surecookie-original-type': 'none',
			},
			inlineBody
		);

		makeManager().executeBlockedScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.hasAttribute( 'type' ) ).toBe( false );
		expect( replaced.textContent ).toBe( inlineBody );
	} );

	test( 'drops attacker-supplied unknown types', () => {
		const blocked = makeBlockedScript( {
			type: 'text/plain',
			'data-surecookie-category': 'necessary',
			'data-surecookie-original-type': 'application/wasm',
		} );

		makeManager().executeBlockedScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.hasAttribute( 'type' ) ).toBe( false );
	} );

	test( 'accepts "speculationrules" — a newer browser-supported type', () => {
		const blocked = makeBlockedScript(
			{
				type: 'text/plain',
				'data-surecookie-category': 'performance',
				'data-surecookie-original-type': 'speculationrules',
			},
			'{"prerender":[]}'
		);

		makeManager().executeBlockedScript( blocked );

		const replaced = document.body.querySelector( 'script' );
		expect( replaced.getAttribute( 'type' ) ).toBe( 'speculationrules' );
	} );
} );

// Quieten eslint about the default import not being used directly:
// the manager is constructed via Object.create() to avoid network side effects.
// eslint-disable-next-line no-unused-expressions
ConsentManagerDefault;
