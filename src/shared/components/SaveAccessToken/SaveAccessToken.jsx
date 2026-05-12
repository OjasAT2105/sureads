import { __ } from '@wordpress/i18n';
import { memo, useEffect, useState } from '@wordpress/element';
import { toast } from '@bsf/force-ui';
import { saveAuthAccessToken } from '@/onboarding/services/restAPI';

/**
 * Get URL parameter value.
 *
 * @param {string} url       The URL to extract from.
 * @param {string} paramName The parameter name.
 * @return {string|null} The parameter value or null.
 */
const getURLParams = ( url, paramName ) => {
	if ( ! url || ! paramName ) {
		return null;
	}
	const urlObj = new URL( url );
	return urlObj.searchParams.get( paramName );
};

/**
 * Remove query parameter from URL.
 *
 * @param {string} url       The URL to modify.
 * @param {string} paramName The parameter name to remove.
 * @return {string} The modified URL.
 */
const removeQueryParams = ( url, paramName ) => {
	if ( ! url || ! paramName ) {
		return url;
	}
	const urlObj = new URL( url );
	urlObj.searchParams.delete( paramName );
	return urlObj.toString();
};

/**
 * Component that captures access token from URL after OAuth redirect
 * and saves it to the backend.
 */
const SaveAccessToken = () => {
	const [ saving, setSaving ] = useState( false );

	const handleSaveToken = async ( token ) => {
		if ( saving || ! token ) {
			return;
		}
		setSaving( true );
		try {
			const response = await saveAuthAccessToken( token );
			if ( ! response?.success ) {
				throw new Error( response?.message );
			}
			toast.success( __( 'Authentication successful', 'surecookie' ), {
				description: __(
					'Authentication completed successfully. Closing tab in 3 seconds…',
					'surecookie'
				),
			} );

			setTimeout( () => {
				window.close();
			}, 3000 );
		} catch ( error ) {
			toast.error(
				error?.message || __( 'Authentication failed', 'surecookie' )
			);
		} finally {
			setSaving( false );
		}
	};

	// Extract access token from URL on mount, clean URL, then save it.
	useEffect( () => {
		const url = window?.location?.href;
		const accessToken = getURLParams( url, 'access_key' );
		if ( ! accessToken ) {
			return;
		}
		const finalURL = removeQueryParams( url, 'access_key' );
		window.history.replaceState( {}, document.title, finalURL );
		handleSaveToken( accessToken );
	}, [] );

	return null;
};

export default memo( SaveAccessToken );
