import { __ } from '@wordpress/i18n';
import { useEffect } from '@wordpress/element';
import { EntityDrawer } from '@/shared/components';
import CategoryFormFields from './CategoryFormFields';

const TIMING = {
	FOCUS_DELAY: 200,
};

/**
 * Category drawer component for adding/editing categories.
 * Uses the shared EntityDrawerLayout with category-specific form fields.
 *
 * @param {Object}       props           - The component props.
 * @param {boolean}      props.isOpen    - Whether the drawer is open.
 * @param {Function}     props.setIsOpen - Function to set the open state.
 * @param {'add'|'edit'} props.mode      - The drawer mode ('add' or 'edit').
 * @param {Object}       props.formData  - The form data object { name, description }.
 * @param {Object}       props.errors    - Validation errors object.
 * @param {Function}     props.register  - Field registration helper from validation hook.
 * @param {Function}     props.setFocus  - Imperative focus setter from validation hook.
 * @param {Function}     props.onUpdate  - Callback when form field changes (fallback when register is not used).
 * @param {Function}     props.onSave    - Callback when Save button is clicked.
 * @param {Function}     props.onCancel  - Callback when Cancel button is clicked.
 * @param {boolean}      props.isSaving  - Whether the form is in a saving state.
 * @return {JSX.Element} The category drawer component.
 */
const CategoryDrawer = ( {
	isOpen,
	setIsOpen,
	mode,
	formData,
	errors,
	register,
	setFocus,
	onUpdate,
	onSave,
	onCancel,
	isSaving,
} ) => {
	const isEditMode = mode === 'edit';
	const drawerTitle = isEditMode
		? __( 'Edit Category', 'surecookie' )
		: __( 'Add New Category', 'surecookie' );
	const saveButtonText = isEditMode
		? __( 'Save', 'surecookie' )
		: __( 'Add Category', 'surecookie' );

	useEffect( () => {
		if ( ! isOpen ) {
			return;
		}

		setTimeout( () => {
			if ( typeof setFocus === 'function' ) {
				setFocus( 'name' );
			}
		}, TIMING.FOCUS_DELAY );
	}, [ isOpen, setFocus ] );

	return (
		<EntityDrawer
			isOpen={ isOpen }
			setIsOpen={ setIsOpen }
			title={ drawerTitle }
			saveLabel={ saveButtonText }
			onSave={ onSave }
			onCancel={ onCancel }
			isSaving={ isSaving }
		>
			<CategoryFormFields
				formData={ formData }
				errors={ errors }
				register={ register }
				onUpdate={ onUpdate }
			/>
		</EntityDrawer>
	);
};

export default CategoryDrawer;
