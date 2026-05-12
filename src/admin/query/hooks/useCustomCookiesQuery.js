/**
 * Custom Cookies Query Hooks
 *
 * Provides TanStack Query hooks for fetching and managing custom cookies
 * with automatic cache invalidation.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { __ } from '@wordpress/i18n';
import { toast } from '@bsf/force-ui';
import { queryKeys } from '@/admin/query/queryKeys';
import {
	getCustomCookiesAPI,
	createCustomCookieAPI,
	updateCustomCookieAPI,
	deleteCustomCookieAPI,
	updateScannedCookieCategoryAPI,
} from '@/admin/services';

/**
 * Hook for fetching all custom cookies
 *
 * @return {Object} Query result with cookies, isLoading, isError, error, refetch
 */
export const useGetCustomCookies = () => {
	return useQuery( {
		queryKey: queryKeys.customCookies.list(),
		queryFn: async () => {
			const response = await getCustomCookiesAPI();
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to load custom cookies', 'surecookie' )
				);
			}
			return Array.isArray( response.cookies )
				? response.cookies
				: Object.values( response.cookies ) || [];
		},
		staleTime: 1000 * 60 * 5, // 5 minutes
		retry: 2,
	} );
};

/**
 * Hook for creating a new custom cookie
 * Automatically invalidates the cookies list after successful creation
 *
 * @return {Object} Mutation result with mutate, mutateAsync, isPending, isError, error
 */
export const useCreateCustomCookie = () => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( data ) => {
			const response = await createCustomCookieAPI( data );
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to create custom cookie', 'surecookie' )
				);
			}
			return response.cookie;
		},
		onSuccess: () => {
			// Invalidate cookies and categories lists to trigger refetch
			queryClient.invalidateQueries( {
				queryKey: queryKeys.customCookies.all,
			} );
			queryClient.invalidateQueries( {
				queryKey: queryKeys.cookieCategories.all,
			} );
			toast.success(
				__( 'Custom cookie created successfully', 'surecookie' )
			);
		},
		onError: ( error ) => {
			toast.error( __( 'Failed to create custom cookie', 'surecookie' ), {
				description: error.message,
			} );
		},
	} );
};

/**
 * Hook for updating an existing custom cookie
 * Automatically invalidates the cookies list after successful update
 *
 * @return {Object} Mutation result with mutate, mutateAsync, isPending, isError, error
 */
export const useUpdateCustomCookie = () => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( { cookieId, data } ) => {
			const response = await updateCustomCookieAPI( cookieId, data );
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to update custom cookie', 'surecookie' )
				);
			}
			return response.cookie;
		},
		onSuccess: () => {
			// Invalidate cookies and categories lists to trigger refetch
			queryClient.invalidateQueries( {
				queryKey: queryKeys.customCookies.all,
			} );
			queryClient.invalidateQueries( {
				queryKey: queryKeys.cookieCategories.all,
			} );
			toast.success(
				__( 'Custom cookie updated successfully', 'surecookie' )
			);
		},
		onError: ( error ) => {
			toast.error( __( 'Failed to update custom cookie', 'surecookie' ), {
				description: error.message,
			} );
		},
	} );
};

/**
 * Hook for deleting a custom cookie
 * Automatically invalidates the cookies list after successful deletion
 *
 * @return {Object} Mutation result with mutate, mutateAsync, isPending, isError, error
 */
export const useDeleteCustomCookie = () => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( cookieId ) => {
			const response = await deleteCustomCookieAPI( cookieId );
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to delete custom cookie', 'surecookie' )
				);
			}
			return response;
		},
		onSuccess: () => {
			// Invalidate cookies and categories lists to trigger refetch
			queryClient.invalidateQueries( {
				queryKey: queryKeys.customCookies.all,
			} );
			queryClient.invalidateQueries( {
				queryKey: queryKeys.cookieCategories.all,
			} );
			toast.success(
				__( 'Custom cookie deleted successfully', 'surecookie' )
			);
		},
		onError: ( error ) => {
			toast.error( __( 'Failed to delete custom cookie', 'surecookie' ), {
				description: error.message,
			} );
		},
	} );
};

/**
 * Hook for updating category of a scanned cookie
 * Automatically invalidates the scanned cookies list after successful update
 *
 * @return {Object} Mutation result with mutate, mutateAsync, isPending, isError, error
 */
export const useUpdateScannedCookieCategory = () => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( { cookieName, currentCategory, newCategory } ) => {
			const response = await updateScannedCookieCategoryAPI( {
				cookie_name: cookieName,
				current_category: currentCategory,
				new_category: newCategory,
			} );
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to update cookie category', 'surecookie' )
				);
			}
			return response;
		},
		onSuccess: () => {
			// Invalidate scanned cookies to trigger refetch
			queryClient.invalidateQueries( {
				queryKey: queryKeys.cookies.all,
			} );
			toast.success(
				__( 'Cookie category updated successfully', 'surecookie' )
			);
		},
		onError: ( error ) => {
			toast.error(
				__( 'Failed to update cookie category', 'surecookie' ),
				{
					description: error.message,
				}
			);
		},
	} );
};
