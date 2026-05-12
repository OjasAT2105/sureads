import { __ } from '@wordpress/i18n';
import { Button, Skeleton, Text } from '@bsf/force-ui';
import { Plus, FolderOpen } from 'lucide-react';
import { PageContentWrapper } from '@/admin/components';
import CookieListTable from './CookieListTable';
import CookieListTableSkeleton from './CookieListTableSkeleton';
import DeleteCookieDialog from './DeleteCookieDialog';
import CookieDrawer from './CookieDrawer';
import ManageCategoriesDrawer from './ManageCategoriesDrawer';
import DeleteCategoryDialog from '../CookieCategories/DeleteCategoryDialog';
import useCustomCookies from './useCustomCookies';

const CreateCustomCookies = () => {
	const {
		cookies,
		categories,
		deleteDialog,
		setDeleteDialog,
		drawer,
		openDrawerForAdd,
		openDrawerForEdit,
		handleDrawerSave,
		handleDrawerCancel,
		handleDeleteRequest,
		confirmDelete,
		isSaving,
		isLoading,
		isEditingScannedCookie,
		// Category management
		isManageCategoriesOpen,
		setIsManageCategoriesOpen,
		manageCategoriesScreen,
		categoryDrawer,
		categoryDeleteDialog,
		setCategoryDeleteDialog,
		isSavingCategory,
		openManageCategories,
		openCategoryDrawerForAdd,
		openCategoryDrawerForEdit,
		handleCategoryDrawerSave,
		handleCategoryDrawerCancel,
		handleCategoryDeleteRequest,
		confirmCategoryDelete,
	} = useCustomCookies();

	return (
		<PageContentWrapper
			pageTitle={ __( 'Manage All Cookies', 'surecookie' ) }
			pageDescription={ __(
				'Create and manage all cookies for your website. These cookies will appear in the selected privacy preference categories.',
				'surecookie'
			) }
		>
			<div className="flex items-center justify-between">
				<Text as="h3" size={ 16 } weight={ 600 }>
					{ isLoading ? (
						<>
							<Skeleton className="h-8 w-28 rounded-md" />
						</>
					) : ! cookies.length ? (
						__( 'Manage Cookies', 'surecookie' )
					) : (
						__( 'All Cookies', 'surecookie' )
					) }
				</Text>
				<div className="flex gap-2">
					{ isLoading ? (
						<>
							<Skeleton className="h-8 w-40 rounded-md" />
							<Skeleton className="h-8 w-28 rounded-md" />
						</>
					) : (
						<>
							<Button
								icon={ <FolderOpen /> }
								size="sm"
								variant="outline"
								onClick={ openManageCategories }
							>
								{ __( 'Manage Categories', 'surecookie' ) }
							</Button>
							{ !! cookies.length && (
								<Button
									icon={ <Plus /> }
									size="sm"
									onClick={ openDrawerForAdd }
								>
									{ __( 'New Cookie', 'surecookie' ) }
								</Button>
							) }
						</>
					) }
				</div>
			</div>

			{ isLoading ? (
				<CookieListTableSkeleton />
			) : cookies.length ? (
				<CookieListTable
					cookies={ cookies }
					categories={ categories }
					onEdit={ openDrawerForEdit }
					onDelete={ handleDeleteRequest }
				/>
			) : (
				<div className="flex flex-col items-center justify-center p-6">
					<Text as="p" size={ 16 } weight={ 600 }>
						{ __(
							'All your cookies will be displayed here',
							'surecookie'
						) }
					</Text>
					<Text
						as="p"
						size={ 14 }
						className="mt-0.5 mb-4"
						color="tertiary"
					>
						{ __(
							'Click the button below to create your first custom cookie',
							'surecookie'
						) }
					</Text>
					<Button
						icon={ <Plus /> }
						size="sm"
						onClick={ openDrawerForAdd }
					>
						{ __( 'New Cookie', 'surecookie' ) }
					</Button>
				</div>
			) }

			<DeleteCookieDialog
				deleteDialog={ deleteDialog }
				setDeleteDialog={ setDeleteDialog }
				onConfirmDelete={ confirmDelete }
			/>

			<CookieDrawer
				isOpen={ drawer.isOpen }
				setIsOpen={ drawer.setIsOpen }
				mode={ drawer.mode }
				formData={ drawer.formData }
				errors={ drawer.errors }
				categories={ categories }
				register={ drawer.register }
				setFocus={ drawer.setFocus }
				onUpdate={ drawer.updateFormData }
				onSave={ handleDrawerSave }
				onCancel={ handleDrawerCancel }
				isSaving={ isSaving }
				isScannedCookie={ isEditingScannedCookie }
			/>

			{ /* Category Management Drawer */ }
			<ManageCategoriesDrawer
				isOpen={ isManageCategoriesOpen }
				setIsOpen={ setIsManageCategoriesOpen }
				categories={ categories }
				onAddCategory={ openCategoryDrawerForAdd }
				onEditCategory={ openCategoryDrawerForEdit }
				onDeleteCategory={ handleCategoryDeleteRequest }
				screen={ manageCategoriesScreen }
				categoryFormMode={ categoryDrawer.mode }
				formData={ categoryDrawer.formData }
				errors={ categoryDrawer.errors }
				register={ categoryDrawer.register }
				setFocus={ categoryDrawer.setFocus }
				onUpdate={ categoryDrawer.updateFormData }
				onSave={ handleCategoryDrawerSave }
				onCancel={ handleCategoryDrawerCancel }
				isSaving={ isSavingCategory }
			/>

			<DeleteCategoryDialog
				deleteDialog={ categoryDeleteDialog }
				setDeleteDialog={ setCategoryDeleteDialog }
				onConfirmDelete={ confirmCategoryDelete }
				categories={ categories }
				cookies={ categoryDeleteDialog.cookies || [] }
			/>
		</PageContentWrapper>
	);
};

export default CreateCustomCookies;
