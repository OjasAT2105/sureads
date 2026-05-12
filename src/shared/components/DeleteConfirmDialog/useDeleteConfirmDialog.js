import { useState, useCallback } from '@wordpress/element';

/**
 * Generic delete dialog state manager.
 * Provides a unified API for delete confirmation dialogs.
 *
 * @example
 * // Basic usage
 * const deleteDialog = useDeleteConfirmDialog();
 *
 * // Open dialog for an entity
 * deleteDialog.open(category);
 *
 * // In component:
 * <Dialog open={deleteDialog.isOpen}>
 *   <Button onClick={deleteDialog.close}>Cancel</Button>
 *   <Button onClick={() => deleteDialog.confirm(deleteMutation)}>Delete</Button>
 * </Dialog>
 *
 * @example
 * // With additional data
 * deleteDialog.open(category, { hasCookies: true, cookieCount: 5 });
 *
 * @param {Object} [initialState] - Optional initial state overrides.
 * @return {Object} Dialog state and handlers.
 */
const useDeleteConfirmDialog = ( initialState = {} ) => {
	const defaultState = {
		isOpen: false,
		entity: null,
		deleting: false,
		...initialState,
	};

	const [ dialog, setDialog ] = useState( defaultState );

	/**
	 * Open the delete confirmation dialog.
	 *
	 * @param {Object} entity         - The entity to be deleted.
	 * @param {Object} [extraData={}] - Additional data to store in dialog state.
	 * @return {void}
	 */
	const open = useCallback( ( entity, extraData = {} ) => {
		setDialog( {
			isOpen: true,
			entity,
			deleting: false,
			...extraData,
		} );
	}, [] );

	/**
	 * Close the delete confirmation dialog.
	 *
	 * @return {void}
	 */
	const close = useCallback( () => {
		setDialog( defaultState );
	}, [ defaultState ] );

	/**
	 * Set the deleting state to true.
	 * Call this before executing the delete mutation.
	 *
	 * @return {void}
	 */
	const setDeleting = useCallback( ( isDeleting = true ) => {
		setDialog( ( prev ) => ( {
			...prev,
			deleting: isDeleting,
		} ) );
	}, [] );

	/**
	 * Execute delete and close dialog on success.
	 *
	 * @param {Function} deleteFn - The delete function/mutation to execute.
	 * @param {*}        [args]   - Optional arguments to pass to deleteFn.
	 * @return {Promise<void>}
	 */
	const confirmDelete = useCallback(
		async ( deleteFn, args ) => {
			if ( ! dialog.entity ) {
				return;
			}

			setDialog( ( prev ) => ( { ...prev, deleting: true } ) );

			try {
				await deleteFn( args );
				close();
			} catch ( error ) {
				setDialog( ( prev ) => ( { ...prev, deleting: false } ) );
				throw error;
			}
		},
		[ dialog.entity, close ]
	);

	/**
	 * Update dialog state with arbitrary data.
	 *
	 * @param {Object|Function} updates - Updates to merge or updater function.
	 * @return {void}
	 */
	const update = useCallback( ( updates ) => {
		setDialog( ( prev ) =>
			typeof updates === 'function'
				? updates( prev )
				: { ...prev, ...updates }
		);
	}, [] );

	return {
		// State
		...dialog, // Spread all dialog properties (isOpen, entity, deleting, etc.)

		// Setters
		setDialog,

		// Actions
		open,
		close,
		setDeleting,
		confirmDelete,
		update,
	};
};

export default useDeleteConfirmDialog;
