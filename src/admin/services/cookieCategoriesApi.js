/**
 * Cookie Categories API Service
 * All API functions related to Cookie Categories are defined here.
 */
import apiFetch from '@wordpress/api-fetch';

/**
 * Get all cookie categories
 *
 * @return {Promise} Promise object representing the API response.
 */
export const getCookieCategoriesAPI = () => {
	return apiFetch( {
		method: 'GET',
		path: '/surecookie/v1/cookies/categories',
	} );
};

/**
 * Create a new cookie category
 *
 * @param {Object} data Category data (name, description, required).
 * @return {Promise} Promise object representing the API response.
 */
export const createCookieCategoryAPI = ( data ) => {
	return apiFetch( {
		method: 'POST',
		path: '/surecookie/v1/cookies/category',
		data,
	} );
};

/**
 * Update an existing cookie category
 *
 * @param {string} categoryId Category ID to update.
 * @param {Object} data       Category data (name, description, required).
 * @return {Promise} Promise object representing the API response.
 */
export const updateCookieCategoryAPI = ( categoryId, data ) => {
	return apiFetch( {
		method: 'PUT',
		path: `/surecookie/v1/cookies/category/${ categoryId }`,
		data,
	} );
};

/**
 * Delete a cookie category
 *
 * @param {string}  categoryId  Category ID to delete.
 * @param {boolean} keepCookies Whether to keep cookies associated with category.
 * @return {Promise} Promise object representing the API response.
 */
export const deleteCookieCategoryAPI = ( categoryId, keepCookies = false ) => {
	return apiFetch( {
		method: 'DELETE',
		path: `/surecookie/v1/cookies/category/${ categoryId }`,
		data: { keep_cookies: keepCookies },
	} );
};
