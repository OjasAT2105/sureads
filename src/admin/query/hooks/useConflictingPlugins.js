/**
 * Conflicting Plugins Query Hook
 *
 * Provides TanStack Query hooks for fetching and deactivating conflicting plugins.
 */

import { __ } from '@wordpress/i18n';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@bsf/force-ui';
import { queryKeys } from '@/admin/query/queryKeys';
import {
	getConflictingPluginsAPI,
	deactivatePluginAPI,
} from '@/admin/services';

/**
 * Hook for fetching conflicting plugins
 *
 * @return {Object} Query result with plugins array, isLoading, isError, error, refetch
 */
export const useConflictingPlugins = () => {
	return useQuery( {
		queryKey: queryKeys.conflictingPlugins.list(),
		queryFn: async () => {
			const response = await getConflictingPluginsAPI();
			if ( ! response.success ) {
				throw new Error(
					response.data ||
						__( 'Failed to load conflicting plugins', 'surecookie' )
				);
			}
			return response.plugins || [];
		},
		staleTime: 1000 * 60 * 2, // 2 minutes
		retry: 1,
	} );
};

/**
 * Hook for deactivating a conflicting plugin
 *
 * @return {Object} Mutation result
 */
export const useDeactivatePlugin = () => {
	const queryClient = useQueryClient();
	return useMutation( {
		mutationFn: async ( pluginPath ) => {
			const response = await deactivatePluginAPI( pluginPath );
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to deactivate plugin.', 'surecookie' )
				);
			}
			return response;
		},
		onSuccess: () => {
			queryClient.invalidateQueries( {
				queryKey: queryKeys.conflictingPlugins.list(),
			} );
		},
		onError: ( error ) => {
			toast.error(
				error.message ||
					__( 'Failed to deactivate plugin.', 'surecookie' )
			);
		},
	} );
};
