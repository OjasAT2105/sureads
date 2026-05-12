/**
 * Shared utility functions for surecookie plugin
 */

import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import { DEFAULT_CATEGORIES } from './constants';
import { __ } from '@wordpress/i18n';

/**
 * Class names utility function.
 * Combines class names using clsx and merges Tailwind CSS classes with twMerge.
 *
 * @param {...string} args - List of class names.
 * @return {string} - Combined class names.
 */
export const cn = ( ...args ) => twMerge( clsx( ...args ) );

/**
 * Append UTM query parameters to a URL.
 *
 * Defaults match the plugin-wide attribution convention — `utm_source=surecookie_plugin`,
 * `utm_medium=wordpress_plugin`, `utm_campaign=core_plugin` — so callers usually only
 * need to supply `content` (the edge identifier). Works on URLs that already carry
 * query strings; overrides any existing utm_* params with the same name.
 *
 * Prefer the server-built map via `getSureCookieLink( key )` — this helper is the
 * fallback / escape hatch for URLs the server doesn't know about.
 *
 * @param {string} url               - Base URL (with or without existing query string).
 * @param {Object} [params]          - UTM parameters.
 * @param {string} [params.source]   - utm_source value.
 * @param {string} [params.medium]   - utm_medium value.
 * @param {string} [params.campaign] - utm_campaign value.
 * @param {string} [params.content]  - utm_content value — the edge identifier.
 * @return {string} URL with UTM query string appended.
 */
export const addUtm = (
	url,
	{
		source = 'surecookie_plugin',
		medium = 'wordpress_plugin',
		campaign = 'core_plugin',
		content,
	} = {}
) => {
	if ( ! url ) {
		return url;
	}

	try {
		const parsed = new URL( url );
		parsed.searchParams.set( 'utm_source', source );
		parsed.searchParams.set( 'utm_medium', medium );
		parsed.searchParams.set( 'utm_campaign', campaign );
		if ( content ) {
			parsed.searchParams.set( 'utm_content', content );
		}
		return parsed.toString();
	} catch ( e ) {
		return url;
	}
};

/**
 * Get category name from ID using provided categories or defaults
 *
 * @param {string} categoryId - The category ID
 * @param {Array}  categories - Optional array of category objects
 * @return {string} The category name
 */
export const getCategoryName = ( categoryId, categories = [] ) => {
	if ( ! categoryId ) {
		return 'Uncategorized';
	}
	// First check provided categories
	const category = categories.find( ( cat ) => cat.id === categoryId );
	if ( category ) {
		return category.name;
	}
	// Fallback to default categories
	const defaultCategory = DEFAULT_CATEGORIES.find(
		( cat ) => cat.id === categoryId
	);
	return defaultCategory ? defaultCategory.name : categoryId;
};

/**
 * Get display text for consent status
 *
 * @param {string} status - The status value
 * @return {string} Human readable status text
 */
export const getStatusDisplay = ( status ) => {
	switch ( status ) {
		case 'accepted':
			return __( 'Accepted', 'surecookie' );
		case 'declined':
			return __( 'Declined', 'surecookie' );
		case 'partially_accepted':
			return __( 'Partially Accepted', 'surecookie' );
		default:
			return status;
	}
};

/**
 * Get the category acceptance status string and color string.
 *
 * @typedef CategoryStatusObject contains the statusText and color.
 * @property {string}  statusText - The display text for the status.
 * @property {string}  color      - The color string for the status.
 *
 * @param    {boolean} status     - The status string.
 * @return {CategoryStatusObject} Object containing statusText and color.
 */
export const getCategoryStatus = ( status ) => {
	return {
		statusText: status
			? __( 'Accepted', 'surecookie' )
			: __( 'Declined', 'surecookie' ),
		color: status ? 'green' : 'red',
	};
};

/**
 * Get color classes for consent status
 *
 * @param {string} status - The status value
 * @return {string} Tailwind CSS classes for the status
 */
export const getStatusColor = ( status ) => {
	switch ( status ) {
		case 'accepted':
			return 'green';
		case 'declined':
			return 'red';
		case 'partially_accepted':
			return 'yellow';
		default:
			return 'neutral';
	}
};

/**
 * Mask an anonymized IP address for display.
 *
 * Converts stored anonymized IPs into a visually masked format so users
 * clearly see the IP is partially hidden, not just ending in .0 by coincidence.
 *
 * IPv4: 103.248.74.0 → 103.248.74.XXX
 * IPv6: 2001:db8:85a3:: → 2001:db8:85a3::XXXX
 *
 * @param {string} ip - The anonymized IP address.
 * @return {string} The masked IP for display.
 */
export const maskIpForDisplay = ( ip ) => {
	if ( ! ip ) {
		return 'N/A';
	}

	// IPv4: replace the last octet (the anonymized .0) with .XXX
	if ( ip.includes( '.' ) && ! ip.includes( ':' ) ) {
		return ip.replace( /\.\d+$/, '.XXX' );
	}

	// IPv6: replace trailing zeroed groups with masked indicator.
	if ( ip.includes( ':' ) ) {
		return ip.replace( /::$/, '::XXXX' ).replace( /:0+(?=:|$)/g, ':XXXX' );
	}

	return ip;
};

/**
 * Get the site timezone string from localized data.
 *
 * @return {{ siteTimezone: string|undefined, gmtOffset: number|undefined }} Site timezone string and GMT offset.
 */
const getSiteTimezoneData = () => {
	const admin = window.surecookieAdminData;
	const pub = window.surecookiePublicSettings;
	return {
		siteTimezone: admin?.siteTimezone || pub?.siteTimezone,
		gmtOffset: admin?.gmtOffset ?? pub?.gmtOffset,
	};
};

/**
 * Format a numeric GMT offset (e.g., 5.5) into a zero-padded label.
 * Returns "UTC" for 0, "(UTC+05:30)" for 5.5, "(UTC-04:00)" for -4.
 *
 * @param {number} offset - GMT offset in hours.
 * @return {string} Formatted offset label.
 */
const formatGmtOffsetLabel = ( offset ) => {
	if ( offset === 0 ) {
		return 'UTC';
	}
	const sign = offset >= 0 ? '+' : '-';
	const abs = Math.abs( offset );
	const hours = String( Math.floor( abs ) ).padStart( 2, '0' );
	const minutes = String( Math.round( ( abs % 1 ) * 60 ) ).padStart( 2, '0' );
	return `(UTC${ sign }${ hours }:${ minutes })`;
};

/**
 * Short month names for DD MMM YYYY format.
 */
const MONTH_NAMES_SHORT = [
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec',
];

/**
 * Format date as DD MMM YYYY, HH:MM:SS in the WordPress site timezone.
 *
 * @param {string|Date} dateString              - Date to format.
 * @param {Object}      options                 - Formatting options.
 * @param {boolean}     options.includeTimezone - Append timezone label (default false).
 * @return {string|null} Formatted date string, or null on invalid input.
 */
export const formatDateTime = (
	dateString,
	{ includeTimezone = false } = {}
) => {
	// -- Parse phase ----------------------------------------------------------
	let date;
	if ( dateString instanceof Date ) {
		date = dateString;
	} else if ( typeof dateString === 'string' ) {
		// Timestamps from the backend are stored in UTC.
		// Append 'Z' so JavaScript parses them as UTC.
		let normalized = dateString.trim();
		if (
			! normalized.endsWith( 'Z' ) &&
			! /[+-]\d{2}:\d{2}$/.test( normalized )
		) {
			normalized = normalized.replace( ' ', 'T' ) + 'Z';
		}
		date = new Date( normalized );
		if ( isNaN( date.getTime() ) ) {
			const timestamp = Date.parse( normalized );
			if ( ! isNaN( timestamp ) ) {
				date = new Date( timestamp );
			} else {
				return null;
			}
		}
	} else {
		return null;
	}

	if ( isNaN( date.getTime() ) ) {
		return null;
	}

	// -- Timezone resolution --------------------------------------------------
	const { siteTimezone, gmtOffset } = getSiteTimezoneData();
	const isIANA =
		typeof siteTimezone === 'string' && siteTimezone.includes( '/' );

	let day, month, monthIdx, year, hours, minutes, seconds, tzLabel;

	if ( isIANA ) {
		// Path A: IANA timezone — use Intl for conversion.
		const dateParts = new Intl.DateTimeFormat( 'en-GB', {
			timeZone: siteTimezone,
			day: '2-digit',
			month: '2-digit',
			year: 'numeric',
		} ).formatToParts( date );

		const timeParts = new Intl.DateTimeFormat( 'en-GB', {
			timeZone: siteTimezone,
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false,
		} ).formatToParts( date );

		day = dateParts.find( ( p ) => p.type === 'day' )?.value;
		monthIdx =
			parseInt(
				dateParts.find( ( p ) => p.type === 'month' )?.value,
				10
			) - 1;
		month = MONTH_NAMES_SHORT[ monthIdx ];
		year = dateParts.find( ( p ) => p.type === 'year' )?.value;
		hours = timeParts.find( ( p ) => p.type === 'hour' )?.value;
		minutes = timeParts.find( ( p ) => p.type === 'minute' )?.value;
		seconds = timeParts.find( ( p ) => p.type === 'second' )?.value;

		// Extract short timezone abbreviation (e.g., "IST", "EST").
		const tzParts = new Intl.DateTimeFormat( 'en-US', {
			timeZone: siteTimezone,
			timeZoneName: 'short',
		} ).formatToParts( date );
		tzLabel =
			tzParts.find( ( p ) => p.type === 'timeZoneName' )?.value || '';
	} else if ( typeof gmtOffset === 'number' ) {
		// Path B: Offset-only timezone — manually shift UTC.
		const offsetMs = gmtOffset * 3600000;
		const shifted = new Date( date.getTime() + offsetMs );

		day = String( shifted.getUTCDate() ).padStart( 2, '0' );
		monthIdx = shifted.getUTCMonth();
		month = MONTH_NAMES_SHORT[ monthIdx ];
		year = shifted.getUTCFullYear();
		hours = String( shifted.getUTCHours() ).padStart( 2, '0' );
		minutes = String( shifted.getUTCMinutes() ).padStart( 2, '0' );
		seconds = String( shifted.getUTCSeconds() ).padStart( 2, '0' );
		tzLabel = formatGmtOffsetLabel( gmtOffset );
	} else {
		// Fallback: No site timezone data — use browser local time.
		day = String( date.getDate() ).padStart( 2, '0' );
		monthIdx = date.getMonth();
		month = MONTH_NAMES_SHORT[ monthIdx ];
		year = date.getFullYear();
		hours = String( date.getHours() ).padStart( 2, '0' );
		minutes = String( date.getMinutes() ).padStart( 2, '0' );
		seconds = String( date.getSeconds() ).padStart( 2, '0' );

		// Get browser timezone abbreviation.
		const browserTz = new Intl.DateTimeFormat( 'en-US', {
			timeZoneName: 'short',
		} ).formatToParts( date );
		tzLabel =
			browserTz.find( ( p ) => p.type === 'timeZoneName' )?.value || '';
	}

	// -- Assemble output ------------------------------------------------------
	const formatted = `${ day } ${ month } ${ year }, ${ hours }:${ minutes }:${ seconds }`;
	return includeTimezone && tzLabel
		? `${ formatted } ${ tzLabel }`
		: formatted;
};

/**
 * Sanitize category name for use as ID
 *
 * @param {string} name - Category name
 * @return {string} Sanitized ID
 */
export const sanitizeCategoryName = ( name ) => {
	return name
		.toLowerCase()
		.replace( /[^a-z0-9]/g, '_' )
		.replace( /_+/g, '_' )
		.replace( /^_|_$/g, '' );
};

/**
 * Check if a cookie is expired
 *
 * @param {Object} cookie - Cookie object with expires property
 * @return {boolean} True if cookie is expired
 */
export const isCookieExpired = ( cookie ) => {
	if ( ! cookie.expires ) {
		return false;
	}
	const expirationDate = new Date( cookie.expires );
	const now = new Date();
	return expirationDate < now;
};

/**
 * Create a resource promise
 *
 * @param {Promise} promise - The promise to create a resource for
 * @return {Object} - The resource promise
 */
export const createResourcePromise = ( promise ) => {
	let status = 'pending';
	let result;

	const suspender = promise.then(
		( data ) => {
			status = 'success';
			result = data;
		},
		( error ) => {
			status = 'error';
			result = error;
		}
	);

	return {
		read() {
			if ( status === 'pending' ) {
				throw suspender;
			} else if ( status === 'error' ) {
				throw result;
			} else if ( status === 'success' ) {
				return result;
			}
		},
	};
};
