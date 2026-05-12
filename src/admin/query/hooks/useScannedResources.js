/**
 * Scanned Resources Query Hook
 *
 * Provides TanStack Query hook for fetching scan-detected scripts and iframes.
 */

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/admin/query/queryKeys';
import { getScannedResourcesAPI } from '@/admin/services';

/**
 * Hook for fetching scan-detected resources (scripts and iframes)
 *
 * @return {Object} Query result with data: { scripts, iframes, metadata }, isLoading, isError, error, refetch
 */
export const useScannedResources = () => {
	return useQuery( {
		queryKey: queryKeys.scannedResources.list(),
		queryFn: async () => {
			const response = await getScannedResourcesAPI();
			if ( ! response.success ) {
				throw new Error(
					response.message || 'Failed to load scanned resources'
				);
			}
			const resources = response.resources || {};
			return {
				scripts: resources.scripts || [],
				iframes: resources.iframes || [],
				metadata: resources.metadata || {},
			};
		},
		staleTime: 1000 * 60 * 5, // 5 minutes
	} );
};
