/**
 * Onboarding REST API Services.
 *
 * @since 0.0.1
 */
import apiFetch from '@wordpress/api-fetch';

/**
 * Save user details during onboarding.
 *
 * @param {Object}  userDetails           User details to save.
 * @param {string}  userDetails.firstName User's first name.
 * @param {string}  userDetails.lastName  User's last name.
 * @param {string}  userDetails.email     User's email address.
 * @param {boolean} userDetails.lead      Whether the user consents to be a lead.
 * @return {Promise<Object>} Response from the API.
 */
export const saveUserDetailsAPI = ( {
	firstName,
	lastName,
	email,
	lead = false,
} ) => {
	return apiFetch( {
		path: '/surecookie/v1/onboarding/save',
		method: 'POST',
		data: {
			first_name: firstName,
			last_name: lastName,
			email,
			lead,
		},
	} );
};

/**
 * Mark onboarding as complete.
 *
 * @return {Promise<Object>} Response from the API.
 */
export const markOnboardingCompleteAPI = () => {
	return apiFetch( {
		path: '/surecookie/v1/onboarding/complete',
		method: 'POST',
	} );
};

/**
 * Fetch AI authentication status.
 *
 * @return {Promise<Object>} The authentication status.
 */
export const getAuth = () => {
	return apiFetch( { path: '/surecookie/v1/auth' } );
};

/**
 * Save AI access token.
 *
 * @param {string} accessKey The access token.
 * @return {Promise<Object>} The response from the API.
 */
export const saveAuthAccessToken = ( accessKey ) => {
	return apiFetch( {
		path: '/surecookie/v1/auth',
		method: 'POST',
		data: { accessKey },
	} );
};
