import { __ } from '@wordpress/i18n';
import { DeleteConfirmDialog } from '@/shared/components';

/**
 * Delete consent log dialog component for confirming log deletion.
 *
 * @param {Object}   props                 - The component props.
 * @param {Object}   props.deleteDialog    - The delete dialog state object.
 * @param {Function} props.onClose         - Callback when dialog should close.
 * @param {Function} props.onConfirmDelete - Callback when delete is confirmed.
 * @return {JSX.Element} The delete consent log dialog component.
 */
const DeleteConsentLogDialog = ( {
	deleteDialog,
	onClose,
	onConfirmDelete,
} ) => {
	const hasEntity = deleteDialog.log || deleteDialog?.logIds?.length;

	if ( ! hasEntity ) {
		return null;
	}

	const title =
		deleteDialog.title || __( 'Delete Consent Log', 'surecookie' );
	const description =
		deleteDialog.description ||
		__(
			'Are you sure you want to delete this consent log? This action cannot be undone.',
			'surecookie'
		);

	return (
		<DeleteConfirmDialog
			isOpen={ deleteDialog.isOpen }
			onClose={ onClose }
			onConfirm={ onConfirmDelete }
			title={ title }
			description={ description }
			isDeleting={ deleteDialog.deleting }
		/>
	);
};

export default DeleteConsentLogDialog;
