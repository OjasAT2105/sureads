import { __ } from '@wordpress/i18n';
import { Button, Dialog, Loader } from '@bsf/force-ui';

/**
 * Generic delete confirmation dialog component.
 * Provides a reusable delete confirmation UI with optional body content.
 *
 * @example
 * // Simple usage
 * <DeleteConfirmDialog
 *   isOpen={deleteDialog.isOpen}
 *   onClose={deleteDialog.close}
 *   onConfirm={handleDelete}
 *   title="Delete Item"
 *   description="Are you sure you want to delete this item?"
 *   isDeleting={deleteDialog.deleting}
 * />
 *
 * @example
 * // With custom body content (e.g., keep cookies switch)
 * <DeleteConfirmDialog
 *   isOpen={deleteDialog.isOpen}
 *   onClose={deleteDialog.close}
 *   onConfirm={handleDelete}
 *   title="Delete Category"
 *   description="This category has cookies assigned."
 *   isDeleting={deleteDialog.deleting}
 * >
 *   <Switch label="Keep cookies" />
 * </DeleteConfirmDialog>
 *
 * @param {Object}                    props                - Component props.
 * @param {boolean}                   props.isOpen         - Whether the dialog is open.
 * @param {Function}                  props.onClose        - Handler called when dialog should close.
 * @param {Function}                  props.onConfirm      - Handler called when delete is confirmed.
 * @param {string}                    props.title          - Dialog title text.
 * @param {import('react').ReactNode} props.description    - Dialog description (can be string or JSX).
 * @param {boolean}                   [props.isDeleting]   - Whether deletion is in progress.
 * @param {string}                    [props.cancelLabel]  - Custom cancel button label.
 * @param {string}                    [props.confirmLabel] - Custom confirm button label.
 * @param {string}                    [props.className]    - Additional className for Dialog.Panel.
 * @param {import('react').ReactNode} [props.children]     - Optional body content (renders in Dialog.Body).
 * @return {JSX.Element} The delete confirmation dialog component.
 */
const DeleteConfirmDialog = ( {
	isOpen,
	onClose,
	onConfirm,
	title,
	description,
	isDeleting = false,
	cancelLabel,
	confirmLabel,
	className = 'gap-4 w-[512px]',
	children,
} ) => {
	const handleClose = ( open ) => {
		if ( ! open && ! isDeleting ) {
			onClose();
		}
	};

	const handleCancel = () => {
		if ( isDeleting ) {
			return;
		}
		onClose();
	};

	const handleConfirm = () => {
		if ( isDeleting ) {
			return;
		}
		onConfirm();
	};

	return (
		<Dialog open={ isOpen } setOpen={ handleClose }>
			<Dialog.Backdrop />
			<Dialog.Panel className={ className }>
				<Dialog.Header>
					<div className="flex items-center justify-between">
						<Dialog.Title>{ title }</Dialog.Title>
						<Dialog.CloseButton type="button" />
					</div>
					<Dialog.Description>{ description }</Dialog.Description>
				</Dialog.Header>

				{ children && <Dialog.Body>{ children }</Dialog.Body> }

				<Dialog.Footer>
					<Button variant="outline" onClick={ handleCancel }>
						{ cancelLabel || __( 'Cancel', 'surecookie' ) }
					</Button>
					<Button
						onClick={ handleConfirm }
						destructive
						icon={
							isDeleting ? <Loader variant="secondary" /> : null
						}
						iconPosition="left"
					>
						{ confirmLabel || __( 'Delete', 'surecookie' ) }
					</Button>
				</Dialog.Footer>
			</Dialog.Panel>
		</Dialog>
	);
};

export default DeleteConfirmDialog;
