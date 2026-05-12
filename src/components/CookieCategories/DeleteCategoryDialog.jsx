import { __, _n, sprintf } from '@wordpress/i18n';
import { Switch, Text } from '@bsf/force-ui';
import {
	useState,
	useEffect,
	createInterpolateElement,
} from '@wordpress/element';
import { DeleteConfirmDialog } from '@/shared/components';

/**
 * Delete category dialog component for confirming category deletion.
 * Uses the shared DeleteConfirmDialog with category-specific UI (cookie list, keep cookies switch).
 *
 * @param {Object}   props                 - The component props.
 * @param {Object}   props.deleteDialog    - The delete dialog state object.
 * @param {Function} props.setDeleteDialog - Function to update delete dialog state.
 * @param {Function} props.onConfirmDelete - Callback when delete is confirmed.
 * @param {Array}    props.categories      - Available categories for transfer.
 * @param {Array}    props.cookies         - Cookies assigned to the category being deleted.
 * @return {JSX.Element} The delete category dialog component.
 */
const DeleteCategoryDialog = ( {
	deleteDialog,
	setDeleteDialog,
	onConfirmDelete,
	categories,
	cookies = [],
} ) => {
	const [ keepCookies, setKeepCookies ] = useState( true );
	const [ targetCategory, setTargetCategory ] = useState( '' );
	const { deleting } = deleteDialog;

	// Reset state when dialog opens
	useEffect( () => {
		if ( ! deleteDialog.isOpen ) {
			return;
		}
		setKeepCookies( true );
		setTargetCategory( '' );
	}, [ deleteDialog.isOpen ] );

	// Filter out the category we are deleting from available targets
	const availableCategories = categories
		? categories.filter( ( cat ) => cat.id !== deleteDialog.category?.id )
		: [];

	const categoryCookies = cookies.filter(
		( categoryItem ) => categoryItem.category === deleteDialog.category?.id
	);

	// Automatically select the uncategorized cookies category
	useEffect( () => {
		if (
			deleteDialog.isOpen &&
			availableCategories.length > 0 &&
			! targetCategory
		) {
			// Find uncategorized category dynamically by ID
			const uncategorized = availableCategories.find(
				( cat ) => cat.id === 'uncategorized'
			);
			if ( uncategorized ) {
				setTargetCategory( uncategorized.id );
			}
		}
	}, [ deleteDialog.isOpen, availableCategories, targetCategory ] );

	const handleDelete = () => {
		if ( deleteDialog.hasCookies && keepCookies ) {
			onConfirmDelete( targetCategory ); // Pass target category ID
		} else {
			onConfirmDelete(); // Normal delete (or delete all cookies if handled by hook)
		}
	};

	const handleClose = () => {
		setDeleteDialog( {
			isOpen: false,
			category: null,
			hasCookies: false,
			cookieCount: 0,
		} );
	};

	// Build description based on whether category has cookies
	const description = deleteDialog.hasCookies
		? createInterpolateElement(
			sprintf(
				// translators: %1$s is the category name, %2$s is the number of cookies
				__(
					'Are you sure you want to delete this cookie category? <br/> The category "%1$s" has %2$s assigned to it:',
					'surecookie'
				),
				deleteDialog.category?.name,
				_n(
					'cookie',
					'cookies',
					deleteDialog.cookieCount,
					'surecookie'
				)
			),
			{
				br: <br />,
			}
		  )
		: __(
			'Are you sure you want to delete this cookie category? This action cannot be undone.',
			'surecookie'
		  );

	return (
		<DeleteConfirmDialog
			isOpen={ deleteDialog.isOpen }
			onClose={ handleClose }
			onConfirm={ handleDelete }
			title={ __( 'Delete Cookie Category', 'surecookie' ) }
			description={ description }
			isDeleting={ deleting }
		>
			{ deleteDialog.hasCookies && (
				<div className="space-y-4">
					{ categoryCookies.length > 0 && (
						<div className="bg-background-secondary border border-border-subtle rounded-md p-3">
							<ul className="list-inside space-y-1 max-h-32 overflow-y-auto">
								{ categoryCookies.map( ( cookie ) => (
									<Text
										key={ cookie.id }
										as="li"
										size={ 12 }
										color="secondary"
										className="truncate"
									>
										{ cookie.name }
									</Text>
								) ) }
							</ul>
						</div>
					) }

					<div className="flex items-center justify-between">
						<Switch
							id="keep-cookies-switch"
							aria-label={ __(
								'Keep cookies when deleting category',
								'surecookie'
							) }
							checked={ keepCookies }
							onChange={ setKeepCookies }
							label={ {
								heading: __( 'Keep cookies', 'surecookie' ),
								description: __(
									'Assigned cookies will be moved to "Uncategorized".',
									'surecookie'
								),
							} }
						/>
					</div>
				</div>
			) }
		</DeleteConfirmDialog>
	);
};

export default DeleteCategoryDialog;
