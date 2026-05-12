import { __ } from '@wordpress/i18n';
import { Button, Text, Drawer, Loader } from '@bsf/force-ui';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { Fragment, useEffect, useRef } from '@wordpress/element';
import { Tooltip } from '@/components';
import { cn } from '@/shared';
import { CategoryFormFields } from '../CookieCategories';

const TIMING = {
	DRAWER_ANIMATION_DURATION: 150,
	FOCUS_DELAY: 200,
};

/**
 * Category item component used inside the manage categories drawer.
 *
 * @param {Object}   props          - Component props.
 * @param {Object}   props.category - The category data.
 * @param {Function} props.onEdit   - Callback when edit button is clicked.
 * @param {Function} props.onDelete - Callback when delete button is clicked.
 * @return {JSX.Element} The category item component.
 */
const CategoryItem = ( { category, onEdit, onDelete } ) => {
	const actionButtons = [
		{
			icon: <Edit2 />,
			onClick: () => onEdit( category ),
			tooltip: __( 'Edit', 'surecookie' ),
		},
		{
			icon: <Trash2 />,
			onClick: () => onDelete( category ),
			isExcluded: category.required,
			isDestructive: true,
			tooltip: __( 'Delete', 'surecookie' ),
		},
	];

	return (
		<div className="bg-background-primary border border-border-subtle rounded-lg pl-4 pr-3 py-3 shadow-sm">
			<div className="flex items-center justify-between gap-2">
				<div className="space-y-0.5">
					<Text as="h5" size={ 14 } weight={ 500 } color="primary">
						{ category.name }
					</Text>
					<Text as="p" size={ 12 } weight={ 400 } color="help">
						{ category.description }
					</Text>
				</div>
				<div className="inline-flex gap-2 items-center [&_svg]:size-3.5">
					{ actionButtons.map( ( button, index ) =>
						button.isExcluded ? (
							<Fragment key={ index } />
						) : (
							<Tooltip key={ index } content={ button.tooltip }>
								<Button
									className={ cn(
										'p-2',
										! button.isDestructive &&
											'text-icon-secondary'
									) }
									variant="ghost"
									size="xs"
									icon={ button.icon }
									onClick={ button.onClick }
									isExcluded={ button.isExcluded }
									destructive={ button.isDestructive }
								/>
							</Tooltip>
						)
					) }
				</div>
			</div>
		</div>
	);
};

/**
 * Category list component that displays all categories.
 *
 * @param {Object}   props            - Component props.
 * @param {Array}    props.categories - Array of category objects.
 * @param {Function} props.onEdit     - Callback when a category is edited.
 * @param {Function} props.onDelete   - Callback when a category is deleted.
 * @return {JSX.Element} The category list component.
 */
const CategoryList = ( { categories, onEdit, onDelete } ) => {
	if ( categories.length === 0 ) {
		return (
			<div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
				<Text as="p" size={ 14 } color="tertiary">
					{ __(
						'No cookie categories found. Click "Add New Category" to create one.',
						'surecookie'
					) }
				</Text>
			</div>
		);
	}

	return (
		<div className="space-y-4">
			{ categories.map( ( category ) => (
				<CategoryItem
					key={ category.id }
					category={ category }
					onEdit={ onEdit }
					onDelete={ onDelete }
				/>
			) ) }
		</div>
	);
};

/**
 * Manage categories drawer component.
 * Displays either a list of cookie categories or an add/edit form in a single drawer.
 *
 * @param {Object}        props                  - Component props.
 * @param {boolean}       props.isOpen           - Whether the drawer is open.
 * @param {Function}      props.setIsOpen        - Function to set the drawer open state.
 * @param {Array}         props.categories       - Array of category objects.
 * @param {Function}      props.onAddCategory    - Callback to navigate to the add category form.
 * @param {Function}      props.onEditCategory   - Callback when a category is edited.
 * @param {Function}      props.onDeleteCategory - Callback when a category is deleted.
 * @param {'list'|'form'} props.screen           - Which screen to show: 'list' or 'form'.
 * @param {'add'|'edit'}  props.categoryFormMode - Whether the form is in add or edit mode.
 * @param {Object}        props.formData         - Form data for the category form.
 * @param {Object}        props.errors           - Validation errors for the category form.
 * @param {Function}      props.register         - Field registration helper from validation hook.
 * @param {Function}      props.setFocus         - Imperative focus setter from validation hook.
 * @param {Function}      props.onUpdate         - Callback when a form field changes.
 * @param {Function}      props.onSave           - Callback when Save button is clicked on the form.
 * @param {Function}      props.onCancel         - Callback when Cancel button is clicked on the form.
 * @param {boolean}       props.isSaving         - Whether the form save is in progress.
 * @return {JSX.Element} The manage categories drawer component.
 */
const ManageCategoriesDrawer = ( {
	isOpen,
	setIsOpen,
	categories,
	onAddCategory,
	onEditCategory,
	onDeleteCategory,
	screen = 'list',
	categoryFormMode = 'add',
	formData,
	errors,
	register,
	setFocus,
	onUpdate,
	onSave,
	onCancel,
	isSaving = false,
} ) => {
	const isFormScreen = screen === 'form';
	const isEditMode = categoryFormMode === 'edit';

	const drawerTitle = isFormScreen
		? isEditMode
			? __( 'Edit Category', 'surecookie' )
			: __( 'Add New Category', 'surecookie' )
		: __( 'Manage Categories', 'surecookie' );

	// Focus the name field when switching to the form screen
	const prevScreen = useRef( screen );
	useEffect( () => {
		if ( screen === 'form' && prevScreen.current !== 'form' ) {
			setTimeout( () => {
				if ( typeof setFocus === 'function' ) {
					setFocus( 'name' );
				}
			}, TIMING.FOCUS_DELAY );
		}
		prevScreen.current = screen;
	}, [ screen, setFocus ] );

	const handleSaveClick = () => {
		if ( typeof onSave !== 'function' || isSaving ) {
			return;
		}
		onSave();
	};

	const handleCancelClick = () => {
		if ( typeof onCancel !== 'function' || isSaving ) {
			return;
		}
		onCancel();
	};

	return (
		<Drawer
			design="simple"
			exitOnEsc
			position="right"
			scrollLock
			setOpen={ setIsOpen }
			open={ isOpen }
			transitionDuration={ TIMING.DRAWER_ANIMATION_DURATION / 1000 }
			className="z-999999"
		>
			<Drawer.Panel className="overflow-y-auto max-h-full">
				<Drawer.Header className="border-b border-border-subtle">
					<div className="flex items-center justify-between">
						<Drawer.Title>{ drawerTitle }</Drawer.Title>
						<Drawer.CloseButton />
					</div>
					{ ! isFormScreen && (
						<Text as="p" size={ 12 } color="tertiary">
							{ __(
								'Manage cookie categories that appear in the privacy preferences modal',
								'surecookie'
							) }
						</Text>
					) }
				</Drawer.Header>

				<Drawer.Body className="overflow-x-hidden py-6 px-5 space-y-4 flex-none">
					{ isFormScreen ? (
						<CategoryFormFields
							formData={ formData }
							errors={ errors }
							register={ register }
							onUpdate={ onUpdate }
						/>
					) : (
						<CategoryList
							categories={ categories }
							onEdit={ onEditCategory }
							onDelete={ onDeleteCategory }
						/>
					) }
				</Drawer.Body>

				<Drawer.Footer className="mt-0 justify-start pt-2 w-full">
					{ isFormScreen ? (
						<>
							<Button
								key="save"
								size="sm"
								onClick={ handleSaveClick }
								variant="primary"
								icon={
									isSaving ? (
										<Loader variant="secondary" />
									) : null
								}
								iconPosition="left"
							>
								{ isEditMode
									? __( 'Save', 'surecookie' )
									: __( 'Add Category', 'surecookie' ) }
							</Button>
							<Button
								key="cancel"
								size="sm"
								onClick={ handleCancelClick }
								variant="outline"
							>
								{ __( 'Cancel', 'surecookie' ) }
							</Button>
						</>
					) : (
						<Button
							key="add"
							size="sm"
							onClick={ onAddCategory }
							variant="outline"
							icon={ <Plus /> }
							className="w-full"
						>
							{ __( 'Add New Category', 'surecookie' ) }
						</Button>
					) }
				</Drawer.Footer>
			</Drawer.Panel>
			<Drawer.Backdrop />
		</Drawer>
	);
};

export default ManageCategoriesDrawer;
