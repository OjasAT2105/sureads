import { __ } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';
import { DeleteConfirmDialog } from '@/shared/components';

/**
 * Delete cookie dialog component for confirming cookie deletion.
 * Uses the shared DeleteConfirmDialog with cookie-specific description.
 *
 * @param {Object}   props                 - The component props.
 * @param {Object}   props.deleteDialog    - The delete dialog state object.
 * @param {Function} props.setDeleteDialog - Function to update delete dialog state.
 * @param {Function} props.onConfirmDelete - Callback when delete is confirmed.
 * @return {JSX.Element} The delete cookie dialog component.
 */
const DeleteCookieDialog = ( {
	deleteDialog,
	setDeleteDialog,
	onConfirmDelete,
} ) => {
	const { deleting } = deleteDialog;

	const handleClose = () => {
		if ( deleting ) {
			return;
		}
		setDeleteDialog( {
			isOpen: false,
			cookie: null,
			deleting: false,
		} );
	};

	const handleConfirm = () => {
		if ( deleting ) {
			return;
		}
		onConfirmDelete();
	};

	// Build description based on whether we have a cookie
	const description = deleteDialog.cookie
		? createInterpolateElement(
			__(
				'Are you sure you want to delete the cookie "<strong></strong>"? This action cannot be undone.',
				'surecookie'
			),
			{
				strong: <strong>{ deleteDialog.cookie.name }</strong>,
			}
		  )
		: __(
			'Are you sure you want to delete this cookie? This action cannot be undone.',
			'surecookie'
		  );

	return (
		<DeleteConfirmDialog
			isOpen={ deleteDialog.isOpen }
			onClose={ handleClose }
			onConfirm={ handleConfirm }
			title={ __( 'Delete Custom Cookie', 'surecookie' ) }
			description={ description }
			isDeleting={ deleting }
		/>
	);
};

export default DeleteCookieDialog;
