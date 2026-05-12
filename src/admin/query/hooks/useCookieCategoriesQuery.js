/**
 * Cookie Categories Query Hooks
 *
 * Provides TanStack Query hooks for fetching and managing cookie categories
 * with automatic cache invalidation.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { __ } from '@wordpress/i18n';
import { toast } from '@bsf/force-ui';
import { queryKeys } from '@/admin/query/queryKeys';
import {
	getCookieCategoriesAPI,
	createCookieCategoryAPI,
	updateCookieCategoryAPI,
	deleteCookieCategoryAPI,
} from '@/admin/services';

/**
 * Hook for fetching all cookie categories
 *
 * @return {Object} Query result with categories, isLoading, isError, error, refetch
 */
export const useCookieCategories = () => {
	return useQuery( {
		queryKey: queryKeys.cookieCategories.list(),
		queryFn: async () => {
			const response = await getCookieCategoriesAPI();
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to load cookie categories', 'surecookie' )
				);
			}
			return Array.isArray( response.categories )
				? response.categories
				: Object.values( response.categories ) || [];
		},
		staleTime: 1000 * 60 * 5, // 5 minutes
		retry: 2,
	} );
};

/**
 * Hook for creating a new cookie category
 * Automatically invalidates the categories list after successful creation
 *
 * @return {Object} Mutation result with mutate, mutateAsync, isPending, isError, error
 */
export const useCreateCategory = () => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( data ) => {
			const response = await createCookieCategoryAPI( data );
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to create category', 'surecookie' )
				);
			}
			return response.category;
		},
		onSuccess: () => {
			// Invalidate categories and cookies lists to trigger refetch
			queryClient.invalidateQueries( {
				queryKey: queryKeys.cookieCategories.all,
			} );
			queryClient.invalidateQueries( {
				queryKey: queryKeys.customCookies.all,
			} );
			toast.success(
				__( 'Category created successfully', 'surecookie' )
			);
		},
		onError: ( error ) => {
			toast.error( __( 'Failed to create category', 'surecookie' ), {
				description: error.message,
			} );
		},
	} );
};

/**
 * Hook for updating an existing cookie category
 * Automatically invalidates the categories list after successful update
 *
 * @return {Object} Mutation result with mutate, mutateAsync, isPending, isError, error
 */
export const useUpdateCategory = () => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( { categoryId, data } ) => {
			const response = await updateCookieCategoryAPI( categoryId, data );
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to update category', 'surecookie' )
				);
			}
			return response.category;
		},
		onSuccess: () => {
			// Invalidate categories and cookies lists to trigger refetch
			queryClient.invalidateQueries( {
				queryKey: queryKeys.cookieCategories.all,
			} );
			queryClient.invalidateQueries( {
				queryKey: queryKeys.customCookies.all,
			} );
			toast.success(
				__( 'Category updated successfully', 'surecookie' )
			);
		},
		onError: ( error ) => {
			toast.error( __( 'Failed to update category', 'surecookie' ), {
				description: error.message,
			} );
		},
	} );
};

/**
 * Hook for deleting a cookie category
 * Automatically invalidates the categories list after successful deletion
 *
 * @return {Object} Mutation result with mutate, mutateAsync, isPending, isError, error
 */
export const useDeleteCategory = () => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( { categoryId, keepCookies = true } ) => {
			const response = await deleteCookieCategoryAPI(
				categoryId,
				keepCookies
			);
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to delete category', 'surecookie' )
				);
			}
			return response;
		},
		onSuccess: () => {
			// Invalidate categories and cookies lists to trigger refetch
			queryClient.invalidateQueries( {
				queryKey: queryKeys.cookieCategories.all,
			} );
			queryClient.invalidateQueries( {
				queryKey: queryKeys.customCookies.all,
			} );
			toast.success(
				__( 'Category deleted successfully', 'surecookie' )
			);
		},
		onError: ( error ) => {
			toast.error( __( 'Failed to delete category', 'surecookie' ), {
				description: error.message,
			} );
		},
	} );
};
