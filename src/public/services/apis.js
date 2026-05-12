/**
 * Public API Service
 * All API functions related to Public are defined here.
 */

import apiFetch from '@wordpress/api-fetch';

/**
 * Get public settings API
 *
 * @return {Promise} Promise object representing the API response.
 */
export const getPublicSettingsAPI = () => {
	return apiFetch( {
		method: 'GET',
		path: '/surecookie/v1/frontend/settings',
	} );
};

/**
 * Update consent log API
 *
 * @param {Object} preferences Cookie preferences.
 * @param {string} actionType  Action type.
 * @param {string} sessionId   Session ID for tracking.
 * @return {Promise} Promise object representing the API response.
 */
export const updateConsentLogAPI = ( preferences, actionType, sessionId ) => {
	return apiFetch( {
		method: 'POST',
		path: '/surecookie/v1/consent-logs/create-log',
		credentials: 'same-origin',
		data: {
			preferences: JSON.stringify( preferences ),
			action_type: actionType,
			session_id: sessionId,
			consent_log_token:
				window.surecookiePublicSettings?.consent_log_token ?? '',
		},
	} );
};

/**
 * Get consent log PDF prerequisites API
 *
 * @param {number} logId Consent log ID.
 * @return {Promise} Promise object representing the API response.
 */
export const getConsentLogPdfPrerequisites = ( logId ) => {
	return apiFetch( {
		method: 'GET',
		path: `/surecookie/v1/consent-logs/generate-pdf?log_id=${ logId }`,
	} );
};
