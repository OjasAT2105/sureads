import { useState } from '@wordpress/element';

/**
 * Custom hook to manage local state for custom cookies.
 * Handles cookies list, delete dialog state, and other UI state.
 *
 * @return {Object} The state variables and setters.
 */
const useCookiesState = () => {
	const [ cookies, setCookies ] = useState( [] );
	const [ categories, setCategories ] = useState( [] );

	const [ deleteDialog, setDeleteDialog ] = useState( {
		isOpen: false,
		cookie: null,
	} );

	return {
		cookies,
		setCookies,
		categories,
		setCategories,
		deleteDialog,
		setDeleteDialog,
	};
};

export default useCookiesState;
