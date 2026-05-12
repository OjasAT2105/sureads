/**
 * Pages Scanner Query Hook
 *
 * Provides TanStack Query mutation for initiating cookie scanning on selected pages.
 */

import { __ } from '@wordpress/i18n';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { initiatePagesScanAPI } from '@/admin/services';
import { queryKeys } from '@/admin/query/queryKeys';

/**
 * Hook for scanning selected pages with TanStack Query mutation
 * Invalidates scanned cookies cache on successful scan
 *
 * @return {Object} Mutation result with mutate, mutateAsync, isPending, isError, error
 */
export const usePagesScanningMutation = () => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( pages ) => {
			const response = await initiatePagesScanAPI( pages );
			if ( ! response.success ) {
				const error = new Error(
					response.message ||
						__( 'Failed to initiate scan', 'surecookie' )
				);
				// Attach error code and rate limit details for UI display.
				error.code =
					response.code || response.data?.code || 'scan_failed';
				error.limit = response.limit ?? null;
				error.used = response.used ?? null;
				error.remaining = response.remaining ?? 0;
				throw error;
			}
			return response;
		},
		onSuccess: () => {
			// Invalidate scanned cookies cache to trigger refetch when scan completes
			queryClient.invalidateQueries( {
				queryKey: queryKeys.cookies.all,
			} );
			// Clear logs cache immediately and invalidate to prevent showing stale logs
			queryClient.setQueryData( queryKeys.siteScanner.logs(), [] );
			queryClient.invalidateQueries( {
				queryKey: queryKeys.siteScanner.logs(),
			} );
		},
	} );
};
