import { useEffect } from '@wordpress/element';
import { useSettings } from '@/contexts/SettingsContext';

/**
 * Custom hook to manage data operations for custom cookies.
 * Handles loading cookies and categories from settings and saving changes.
 *
 * @param {Function} setCookies    - Function to update cookies state.
 * @param {Function} setCategories - Function to update categories state.
 * @return {Object} Data handlers and utilities.
 */
const useCookiesData = ( setCookies, setCategories ) => {
	const { getCurrentValue, updateSetting } = useSettings();

	const defaultCategories =
		window.surecookieAdminData?.cookieCategories || {};

	// Load cookies and categories from settings
	useEffect( () => {
		// Load categories
		const savedCategories = getCurrentValue( 'cookie_categories' );
		const finalCategories =
			savedCategories &&
			Array.isArray( savedCategories ) &&
			savedCategories.length > 0
				? savedCategories
				: defaultCategories;
		setCategories( finalCategories );

		// Load cookies
		const savedCookies = getCurrentValue( 'custom_cookies' ) || [];
		setCookies( savedCookies );
	}, [
		getCurrentValue( 'cookie_categories' ),
		getCurrentValue( 'custom_cookies' ),
	] );

	/**
	 * Save cookies to settings.
	 *
	 * @param {Array} cookies - The cookies array to save.
	 * @return {void}
	 */
	const saveCookies = ( cookies ) => {
		updateSetting( 'custom_cookies', cookies );
	};

	return {
		defaultCategories,
		saveCookies,
		getCurrentValue,
	};
};

export default useCookiesData;
