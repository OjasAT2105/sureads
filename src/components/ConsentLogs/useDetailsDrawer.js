import { useState, useCallback } from '@wordpress/element';

/**
 * Simple drawer hook for viewing entity details.
 * Provides basic open/close functionality for read-only drawers.
 *
 * @return {Object} Drawer state and handlers.
 */
const useDetailsDrawer = () => {
	const [ isOpen, setIsOpen ] = useState( false );
	const [ entity, setEntity ] = useState( null );

	/**
	 * Open drawer for viewing entity details.
	 *
	 * @param {Object} item - The entity object to display.
	 * @return {void}
	 */
	const openForView = useCallback( ( item ) => {
		setEntity( item );
		setIsOpen( true );
	}, [] );

	/**
	 * Close the drawer and reset state.
	 *
	 * @return {void}
	 */
	const close = useCallback( () => {
		setIsOpen( false );
		setEntity( null );
	}, [] );

	return {
		// State
		isOpen,
		setIsOpen,
		entity,

		// Actions
		openForView,
		close,
	};
};

export default useDetailsDrawer;
