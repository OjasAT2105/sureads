import { __, _n, sprintf } from '@wordpress/i18n';
import { useCallback } from '@wordpress/element';
import { useDeleteConsentLog } from '@/admin/query/hooks';
import { useDeleteConfirmDialog } from '@/shared';

/**
 * Custom hook for managing consent log deletion with confirmation dialog.
 * Uses the shared delete confirm dialog hook for state management.
 *
 * @param {Object}   options                   - Hook options
 * @param {Object}   options.paginationContext - Pagination context (currentPage, perPage, totalItems)
 * @param {Array}    options.currentLogs       - Current logs on the page
 * @param {Function} options.onNavigate        - Callback to navigate to target page
 * @param {Function} [options.onAfterDelete]   - Optional callback after successful delete.
 * @return {Object} Hook state and handlers.
 */
const useDeleteConsentLogDialog = ( {
	paginationContext,
	currentLogs = [],
	onNavigate,
	onAfterDelete,
} = {} ) => {
	// Use shared delete dialog hook
	const deleteDialogHook = useDeleteConfirmDialog( {
		log: null,
		mode: 'single',
		logIds: [],
		title: '',
		description: '',
	} );

	const deleteMutation = useDeleteConsentLog( { onNavigate } );

	/**
	 * Open the delete confirmation dialog for a specific log.
	 *
	 * @param {Object} log - The consent log to delete.
	 * @return {void}
	 */
	const openDeleteDialog = useCallback(
		( log ) => {
			deleteDialogHook.open( log, {
				log,
				mode: 'single',
				logIds: [ log?.id ].filter( Boolean ),
				title: __( 'Delete Consent Log', 'surecookie' ),
				description: __(
					'Are you sure you want to delete this consent log? This action cannot be undone.',
					'surecookie'
				),
			} );
		},
		[ deleteDialogHook ]
	);

	/**
	 * Open the delete confirmation dialog for bulk deletion.
	 *
	 * @param {Array<number>} logIds - Array of consent log IDs to delete.
	 * @return {void}
	 */
	const openBulkDeleteDialog = useCallback(
		( logIds = [] ) => {
			if ( ! logIds.length ) {
				return;
			}

			deleteDialogHook.open( null, {
				log: null,
				mode: 'bulk',
				logIds,
				title: __( 'Delete Selected Consent Logs', 'surecookie' ),
				description: sprintf(
					// translators: %s: the log string pluralized.
					__(
						'Are you sure you want to delete the selected consent %s? This action cannot be undone.',
						'surecookie'
					),
					_n( 'log', 'logs', logIds.length, 'surecookie' )
				),
			} );
		},
		[ deleteDialogHook ]
	);

	/**
	 * Confirm and execute the log deletion.
	 *
	 * @return {void}
	 */
	const confirmDelete = useCallback( () => {
		const logIds = deleteDialogHook.logIds?.length
			? deleteDialogHook.logIds
			: deleteDialogHook.entity
				? [ deleteDialogHook.entity.id ]
				: [];

		if ( ! logIds.length ) {
			return;
		}

		deleteDialogHook.setDeleting( true );

		// Calculate target page before deletion (handles single and bulk)
		let context = {};
		if ( paginationContext && currentLogs.length > 0 ) {
			const remainingLogsOnPage = currentLogs.length - logIds.length;
			const willEmptyCurrentPage = remainingLogsOnPage <= 0;
			const targetPage =
				willEmptyCurrentPage && paginationContext.currentPage > 1
					? paginationContext.currentPage - 1
					: paginationContext.currentPage;

			context = {
				currentPage: paginationContext.currentPage,
				targetPage,
				perPage: paginationContext.perPage,
			};
		}

		deleteMutation.mutate(
			{
				logIds,
				context,
			},
			{
				onSuccess: () => {
					deleteDialogHook.close();
					if ( onAfterDelete ) {
						onAfterDelete();
					}
				},
				onError: () => {
					deleteDialogHook.setDeleting( false );
				},
			}
		);
	}, [
		deleteDialogHook,
		deleteMutation,
		paginationContext,
		currentLogs,
		onAfterDelete,
	] );

	// Build deleteDialog object for backward compatibility
	const deleteDialog = {
		isOpen: deleteDialogHook.isOpen,
		log: deleteDialogHook.entity,
		deleting: deleteDialogHook.deleting,
		title: deleteDialogHook.title,
		description: deleteDialogHook.description,
		mode: deleteDialogHook.mode,
		logIds: deleteDialogHook.logIds,
	};

	return {
		deleteDialog,
		openDeleteDialog,
		openBulkDeleteDialog,
		closeDeleteDialog: deleteDialogHook.close,
		confirmDelete,
		isDeleting: deleteDialogHook.deleting,
	};
};

export default useDeleteConsentLogDialog;
