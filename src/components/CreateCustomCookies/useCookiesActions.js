/**
 * Custom hook for cookie-related actions (delete, expiration calculation).
 * Contains business logic for managing custom cookies.
 *
 * @param {Object}   props                 - Hook dependencies.
 * @param {Array}    props.cookies         - Current cookies array.
 * @param {Function} props.setCookies      - Function to update cookies state.
 * @param {Function} props.saveCookies     - Function to persist cookies to settings.
 * @param {Object}   props.deleteDialog    - Delete dialog state.
 * @param {Function} props.setDeleteDialog - Function to update delete dialog state.
 * @return {Object} Action handlers.
 */
const useCookiesActions = ( {
	cookies,
	setCookies,
	saveCookies,
	deleteDialog,
	setDeleteDialog,
} ) => {
	/**
	 * Calculate expiration date based on duration in days.
	 *
	 * @param {string} duration - Duration in days.
	 * @return {string} ISO date string of expiration date.
	 */
	const calculateExpirationDate = ( duration ) => {
		if ( ! duration ) {
			return '';
		}

		const now = new Date();
		const days = parseInt( duration );

		// If duration is a valid number, calculate expiration date
		if ( ! isNaN( days ) ) {
			const expirationDate = new Date(
				now.getTime() + days * 24 * 60 * 60 * 1000
			);
			return expirationDate.toISOString();
		}

		// Default to 30 days if format is not recognized
		return new Date(
			now.getTime() + 30 * 24 * 60 * 60 * 1000
		).toISOString();
	};

	/**
	 * Handle delete request - opens delete confirmation dialog.
	 *
	 * @param {Object} cookie - The cookie to delete.
	 * @return {void}
	 */
	const handleDeleteRequest = ( cookie ) => {
		setDeleteDialog( {
			isOpen: true,
			cookie,
		} );
	};

	/**
	 * Confirm delete - removes the cookie from state and saves.
	 *
	 * @return {void}
	 */
	const confirmDelete = () => {
		if ( ! deleteDialog.cookie ) {
			return;
		}

		const updatedCookies = cookies.filter(
			( cookie ) => cookie.id !== deleteDialog.cookie.id
		);

		setCookies( updatedCookies );
		saveCookies( updatedCookies );

		setDeleteDialog( {
			isOpen: false,
			cookie: null,
		} );
	};

	return {
		calculateExpirationDate,
		handleDeleteRequest,
		confirmDelete,
	};
};

export default useCookiesActions;
