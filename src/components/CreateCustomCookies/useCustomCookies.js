import { useCallback, useState, useMemo } from '@wordpress/element';
import {
	useGetCustomCookies,
	useCreateCustomCookie,
	useUpdateCustomCookie,
	useDeleteCustomCookie,
	useCookieCategories,
	useCreateCategory,
	useUpdateCategory,
	useDeleteCategory,
	useScannedCookies,
	useUpdateScannedCookieCategory,
} from '@/admin/query/hooks';
import useCookieDrawer from './useCookieDrawer';
import useCategoryDrawer from '../CookieCategories/useCategoryDrawer';
import { useCRUDOperations } from '@/shared/hooks';
import { useDeleteConfirmDialog } from '@/shared/components';
import { useSettings } from '@/admin/context';

/**
 * Main orchestrator hook for managing custom cookies via API.
 * Composes query hooks and provides a unified API to the component.
 *
 * @return {Object} All state, actions, and handlers needed by CreateCustomCookies component.
 */
const useCustomCookies = () => {
	const { isLoading: isSettingsLoading } = useSettings();

	// Query hooks for custom cookies
	const { data: customCookies = [], isLoading: isLoadingCookies } =
		useGetCustomCookies();

	// Query hooks for scanned cookies
	const { data: scannedData, isLoading: isLoadingScannedCookies } =
		useScannedCookies();

	// Query hooks for categories
	const { data: categories = [], isLoading: isLoadingCategories } =
		useCookieCategories();

	/**
	 * Convert Unix timestamp to days from now.
	 *
	 * @param {number|string} expires - Unix timestamp (seconds or milliseconds).
	 * @return {string} Number of days or empty string if invalid.
	 */
	const convertExpiresToDays = ( expires ) => {
		if ( ! expires ) {
			return '';
		}

		const expiresNum = Number( expires );
		if ( isNaN( expiresNum ) ) {
			return '';
		}

		// Handle both seconds and milliseconds timestamps
		const expiresMs =
			expiresNum > 9999999999 ? expiresNum : expiresNum * 1000;
		const nowMs = Date.now();
		const diffMs = expiresMs - nowMs;

		if ( diffMs <= 0 ) {
			return '0';
		}

		const days = Math.ceil( diffMs / ( 1000 * 60 * 60 * 24 ) );
		return String( days );
	};

	/**
	 * Flatten scanned cookies from category-grouped structure to flat array.
	 * Each cookie gets a 'type' field set to 'scanned' and 'category' set to the category ID.
	 */
	const flattenedScannedCookies = useMemo( () => {
		const scannedCategories = scannedData?.cookies || [];
		const flattened = [];

		scannedCategories.forEach( ( categoryGroup ) => {
			const categoryCookies = categoryGroup.cookies || [];
			categoryCookies.forEach( ( cookie ) => {
				flattened.push( {
					...cookie,
					type: 'scanned',
					category: categoryGroup.id,
					categoryName: categoryGroup.name,
					// Map scanned cookie fields to match custom cookie structure
					duration: convertExpiresToDays( cookie.expires ),
					provider: cookie.provider || '',
					purpose: cookie.purpose || '',
					description: cookie.description || '',
				} );
			} );
		} );

		return flattened;
	}, [ scannedData ] );

	/**
	 * Merge custom cookies (with type 'custom') and scanned cookies.
	 * Custom cookies are displayed first.
	 * Scanned cookies with the same name as custom cookies are excluded to avoid duplicates.
	 */
	const allCookies = useMemo( () => {
		const customWithType = customCookies.map( ( cookie ) => ( {
			...cookie,
			type: cookie.type || 'custom',
		} ) );

		// Filter out scanned cookies that already exist as custom cookies (by name)
		const customCookieNames = new Set(
			customCookies.map( ( c ) => c.name )
		);
		const uniqueScannedCookies = flattenedScannedCookies.filter(
			( cookie ) => ! customCookieNames.has( cookie.name )
		);

		return [ ...customWithType, ...uniqueScannedCookies ];
	}, [ customCookies, flattenedScannedCookies ] );

	// Track if current editing cookie is scanned (read-only mode for most fields)
	const [ isEditingScannedCookie, setIsEditingScannedCookie ] =
		useState( false );

	// Track scanned cookie details for category update
	const [ scannedCookieDetails, setScannedCookieDetails ] = useState( {
		name: '',
		currentCategory: '',
	} );

	// Mutation hooks for cookies
	const createMutation = useCreateCustomCookie();
	const updateMutation = useUpdateCustomCookie();
	const deleteMutation = useDeleteCustomCookie();
	const updateScannedCategoryMutation = useUpdateScannedCookieCategory();

	// Mutation hooks for categories
	const createCategoryMutation = useCreateCategory();
	const updateCategoryMutation = useUpdateCategory();
	const deleteCategoryMutation = useDeleteCategory();

	// Use shared CRUD operations for unified state
	const { isSaving: isSavingCustom, isDeleting } = useCRUDOperations( {
		createMutation,
		updateMutation,
		deleteMutation,
	} );

	// Combined isSaving state includes scanned cookie category updates
	const isSaving = isSavingCustom || updateScannedCategoryMutation.isPending;

	// Category CRUD operations state
	const { isSaving: isSavingCategory } = useCRUDOperations( {
		createMutation: createCategoryMutation,
		updateMutation: updateCategoryMutation,
		deleteMutation: deleteCategoryMutation,
	} );

	// Use shared delete dialog hook for cookies
	const deleteDialogHook = useDeleteConfirmDialog( {
		cookie: null,
	} );

	// Use shared delete dialog hook for categories
	const categoryDeleteDialogHook = useDeleteConfirmDialog( {
		category: null,
		hasCookies: false,
		cookieCount: 0,
		cookies: [],
	} );

	// Drawer state for cookies
	const drawer = useCookieDrawer();

	// Drawer state for categories
	const categoryDrawer = useCategoryDrawer();

	// Manage categories drawer state
	const [ isManageCategoriesOpen, setIsManageCategoriesOpen ] =
		useState( false );

	// Which screen is active inside the manage categories drawer: 'list' or 'form'
	const [ manageCategoriesScreen, setManageCategoriesScreen ] =
		useState( 'list' );

	/**
	 * Open drawer for adding a new cookie.
	 * Pre-selects first available category if exists.
	 *
	 * @return {void}
	 */
	const openDrawerForAdd = useCallback( () => {
		const defaultCategory = categories.length > 0 ? categories[ 0 ].id : '';
		drawer.openForAdd( { category: defaultCategory } );
	}, [ drawer, categories ] );

	/**
	 * Open drawer for editing a cookie.
	 * Sets read-only mode for scanned cookies (only category is editable).
	 *
	 * @param {Object} cookie - The cookie to edit.
	 * @return {void}
	 */
	const openDrawerForEdit = useCallback(
		( cookie ) => {
			const isScanned = cookie.type === 'scanned';
			setIsEditingScannedCookie( isScanned );

			// Store scanned cookie details for category update API
			if ( isScanned ) {
				setScannedCookieDetails( {
					name: cookie.name,
					currentCategory: cookie.category,
				} );
			}

			drawer.openForEdit( cookie );
		},
		[ drawer ]
	);

	/**
	 * Handle drawer save - validates and calls appropriate mutation.
	 * For scanned cookies, only the category field is updated (no validation needed).
	 *
	 * @return {void}
	 */
	const handleDrawerSave = useCallback( () => {
		// For scanned cookies, bypass form validation and directly update category
		if ( isEditingScannedCookie ) {
			const newCategory = drawer.formData.category;

			// Validate category is selected
			if ( ! newCategory ) {
				return;
			}

			updateScannedCategoryMutation.mutate(
				{
					cookieName: scannedCookieDetails.name,
					currentCategory: scannedCookieDetails.currentCategory,
					newCategory,
				},
				{
					onSuccess: () => {
						drawer.close();
						setIsEditingScannedCookie( false );
						setScannedCookieDetails( {
							name: '',
							currentCategory: '',
						} );
					},
				}
			);
			return;
		}

		const onValid = () => {
			const formData = drawer.formData;

			if ( drawer.mode === 'add' ) {
				// Create new custom cookie via API
				const cookieData = {
					name: formData.name,
					category: formData.category,
					description: formData.description || '',
					duration: formData.duration || '',
					provider: formData.provider || '',
					purpose: formData.purpose || '',
					domain: formData.domain || '',
					type: 'custom',
				};

				createMutation.mutate( cookieData, {
					onSuccess: () => {
						drawer.close();
						setIsEditingScannedCookie( false );
					},
				} );
			} else {
				// Update existing custom cookie via API
				const cookieData = {
					name: formData.name,
					category: formData.category,
					description: formData.description || '',
					duration: formData.duration || '',
					provider: formData.provider || '',
					purpose: formData.purpose || '',
					domain: formData.domain || '',
					type: 'custom',
				};

				updateMutation.mutate(
					{
						cookieId: drawer.entityId,
						data: cookieData,
					},
					{
						onSuccess: () => {
							drawer.close();
							setIsEditingScannedCookie( false );
						},
					}
				);
			}
		};

		const onInvalid = () => {
			// Validation errors are already displayed in the drawer
		};

		return drawer.handleSubmit( onValid, onInvalid )();
	}, [
		drawer,
		createMutation,
		updateMutation,
		updateScannedCategoryMutation,
		isEditingScannedCookie,
		scannedCookieDetails,
	] );

	/**
	 * Handle drawer cancel - closes drawer without saving.
	 *
	 * @return {void}
	 */
	const handleDrawerCancel = useCallback( () => {
		drawer.close();
		setIsEditingScannedCookie( false );
		setScannedCookieDetails( { name: '', currentCategory: '' } );
	}, [ drawer ] );

	/**
	 * Handle delete request - opens delete confirmation dialog.
	 *
	 * @param {Object} cookie - The cookie to delete.
	 * @return {void}
	 */
	const handleDeleteRequest = useCallback(
		( cookie ) => {
			deleteDialogHook.open( cookie, { cookie } );
		},
		[ deleteDialogHook ]
	);

	/**
	 * Confirm delete - removes the cookie via API.
	 *
	 * @return {void}
	 */
	const confirmDelete = useCallback( () => {
		if ( ! deleteDialogHook.entity ) {
			return;
		}

		deleteDialogHook.setDeleting( true );

		deleteMutation.mutate( deleteDialogHook.entity.id, {
			onSuccess: () => {
				deleteDialogHook.close();
			},
		} );
	}, [ deleteDialogHook, deleteMutation ] );

	// Build deleteDialog object for backward compatibility
	const deleteDialog = {
		isOpen: deleteDialogHook.isOpen,
		cookie: deleteDialogHook.cookie || deleteDialogHook.entity,
		deleting: deleteDialogHook.deleting,
	};

	// ==================== Category Management ====================

	/**
	 * Open the manage categories drawer.
	 *
	 * @return {void}
	 */
	const openManageCategories = useCallback( () => {
		setIsManageCategoriesOpen( true );
	}, [] );

	/**
	 * Close the manage categories drawer and reset to list screen.
	 *
	 * @param {boolean} open - The new open state.
	 * @return {void}
	 */
	const handleSetIsManageCategoriesOpen = useCallback(
		( open ) => {
			setIsManageCategoriesOpen( open );
			if ( ! open ) {
				setManageCategoriesScreen( 'list' );
				categoryDrawer.close();
			}
		},
		[ categoryDrawer ]
	);

	/**
	 * Close the manage categories drawer.
	 *
	 * @return {void}
	 */
	const closeManageCategories = useCallback( () => {
		handleSetIsManageCategoriesOpen( false );
	}, [ handleSetIsManageCategoriesOpen ] );

	/**
	 * Open the form screen within the manage categories drawer to add a new category.
	 *
	 * @return {void}
	 */
	const openCategoryDrawerForAdd = useCallback( () => {
		categoryDrawer.openForAdd();
		setManageCategoriesScreen( 'form' );
	}, [ categoryDrawer ] );

	/**
	 * Open the form screen within the manage categories drawer to edit a category.
	 *
	 * @param {Object} category - The category to edit.
	 * @return {void}
	 */
	const openCategoryDrawerForEdit = useCallback(
		( category ) => {
			categoryDrawer.openForEdit( category );
			setManageCategoriesScreen( 'form' );
		},
		[ categoryDrawer ]
	);

	/**
	 * Handle category form save - validates, calls appropriate API, and returns to list screen.
	 *
	 * @return {void}
	 */
	const handleCategoryDrawerSave = useCallback( () => {
		const onValid = () => {
			if ( categoryDrawer.mode === 'add' ) {
				// Create new category via API
				const data = {
					name: categoryDrawer.formData.name,
					description: categoryDrawer.formData.description,
					required: false,
				};
				createCategoryMutation.mutate( data, {
					onSuccess: () => {
						categoryDrawer.close();
						setManageCategoriesScreen( 'list' );
					},
				} );
			} else {
				// Update existing category via API
				const data = {
					name: categoryDrawer.formData.name,
					description: categoryDrawer.formData.description,
				};
				updateCategoryMutation.mutate(
					{ categoryId: categoryDrawer.entityId, data },
					{
						onSuccess: () => {
							categoryDrawer.close();
							setManageCategoriesScreen( 'list' );
						},
					}
				);
			}
		};

		const onInvalid = () => {};

		return categoryDrawer.handleSubmit( onValid, onInvalid )();
	}, [ categoryDrawer, createCategoryMutation, updateCategoryMutation ] );

	/**
	 * Handle category form cancel - returns to list screen without saving.
	 *
	 * @return {void}
	 */
	const handleCategoryDrawerCancel = useCallback( () => {
		categoryDrawer.close();
		setManageCategoriesScreen( 'list' );
	}, [ categoryDrawer ] );

	/**
	 * Handle category delete request - opens delete confirmation dialog.
	 *
	 * @param {Object} category - The category to delete.
	 * @return {void}
	 */
	const handleCategoryDeleteRequest = useCallback(
		( category ) => {
			// Filter all cookies (custom + scanned) assigned to this category
			const categoryCookies = allCookies.filter(
				( cookie ) => cookie.category === category.id
			);

			categoryDeleteDialogHook.open( category, {
				category,
				hasCookies: categoryCookies.length > 0,
				cookieCount: categoryCookies.length,
				cookies: categoryCookies,
			} );
		},
		[ allCookies, categoryDeleteDialogHook ]
	);

	/**
	 * Confirm category deletion and call API.
	 *
	 * @param {string} targetCategory - Target category ID for cookie transfer (optional).
	 * @return {void}
	 */
	const confirmCategoryDelete = useCallback(
		( targetCategory = null ) => {
			const categoryId = categoryDeleteDialogHook.category?.id;
			const keepCookies =
				targetCategory !== null && targetCategory !== undefined;

			categoryDeleteDialogHook.setDeleting( true );
			deleteCategoryMutation.mutate(
				{ categoryId, keepCookies },
				{
					onSuccess: () => {
						categoryDeleteDialogHook.close();
					},
				}
			);
		},
		[ categoryDeleteDialogHook, deleteCategoryMutation ]
	);

	// Build categoryDeleteDialog object for backward compatibility
	const categoryDeleteDialog = {
		isOpen: categoryDeleteDialogHook.isOpen,
		category: categoryDeleteDialogHook.category,
		hasCookies: categoryDeleteDialogHook.hasCookies,
		cookieCount: categoryDeleteDialogHook.cookieCount,
		cookies: categoryDeleteDialogHook.cookies,
		deleting: categoryDeleteDialogHook.deleting,
	};

	return {
		// State
		cookies: allCookies,
		customCookies,
		scannedCookies: flattenedScannedCookies,
		categories,
		deleteDialog,
		setDeleteDialog: deleteDialogHook.setDialog,
		isLoading:
			isLoadingCookies ||
			isLoadingScannedCookies ||
			isLoadingCategories ||
			isSettingsLoading,
		isSaving,
		isDeleting,
		isEditingScannedCookie,

		// Drawer state
		drawer,

		// Drawer actions
		openDrawerForAdd,
		openDrawerForEdit,
		handleDrawerSave,
		handleDrawerCancel,

		// Cookie actions
		handleDeleteRequest,
		confirmDelete,

		// Category management state
		isManageCategoriesOpen,
		setIsManageCategoriesOpen: handleSetIsManageCategoriesOpen,
		manageCategoriesScreen,
		categoryDrawer,
		categoryDeleteDialog,
		setCategoryDeleteDialog: categoryDeleteDialogHook.setDialog,
		isSavingCategory,

		// Category management actions
		openManageCategories,
		closeManageCategories,
		openCategoryDrawerForAdd,
		openCategoryDrawerForEdit,
		handleCategoryDrawerSave,
		handleCategoryDrawerCancel,
		handleCategoryDeleteRequest,
		confirmCategoryDelete,
	};
};

export default useCustomCookies;
