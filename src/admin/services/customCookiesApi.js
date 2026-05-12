/**
 * Custom Cookies API Service
 * All API functions related to Custom Cookies are defined here.
 */
import apiFetch from '@wordpress/api-fetch';

/**
 * Get all custom cookies
 *
 * @return {Promise} Promise object representing the API response.
 */
export const getCustomCookiesAPI = () => {
	return apiFetch( {
		method: 'GET',
		path: '/surecookie/v1/cookies/custom-cookies',
	} );
};

/**
 * Create a new custom cookie
 *
 * @param {Object} data Cookie data (name, category, description, duration, provider, purpose, domain, type).
 * @return {Promise} Promise object representing the API response.
 */
export const createCustomCookieAPI = ( data ) => {
	return apiFetch( {
		method: 'POST',
		path: '/surecookie/v1/cookies/custom-cookie',
		data,
	} );
};

/**
 * Update an existing custom cookie
 *
 * @param {string} cookieId Cookie ID to update.
 * @param {Object} data     Cookie data (name, category, description, duration, provider, purpose, domain).
 * @return {Promise} Promise object representing the API response.
 */
export const updateCustomCookieAPI = ( cookieId, data ) => {
	return apiFetch( {
		method: 'PUT',
		path: `/surecookie/v1/cookies/custom-cookie/${ cookieId }`,
		data,
	} );
};

/**
 * Delete a custom cookie
 *
 * @param {string} cookieId Cookie ID to delete.
 * @return {Promise} Promise object representing the API response.
 */
export const deleteCustomCookieAPI = ( cookieId ) => {
	return apiFetch( {
		method: 'DELETE',
		path: `/surecookie/v1/cookies/custom-cookie/${ cookieId }`,
	} );
};

/**
 * Update category of a scanned cookie
 *
 * @param {Object} data Data containing cookie_name, current_category, and new_category.
 * @return {Promise} Promise object representing the API response.
 */
export const updateScannedCookieCategoryAPI = ( data ) => {
	return apiFetch( {
		method: 'PUT',
		path: '/surecookie/v1/cookies/scanned-cookie/category',
		data,
	} );
};
