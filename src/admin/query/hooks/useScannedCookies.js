/**
 * Scanned Cookies Query Hook
 *
 * Provides TanStack Query hook for fetching scanned cookies.
 */

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/admin/query/queryKeys';
import { getScannedCookiesAPI } from '@/admin/services';

/**
 * Hook for fetching scanned cookies
 *
 * @return {Object} Query result with data: { cookies, scanning_details }, isLoading, isError, error, refetch
 */
export const useScannedCookies = () => {
	return useQuery( {
		queryKey: queryKeys.cookies.scanned(),
		queryFn: async () => {
			const response = await getScannedCookiesAPI();
			if ( ! response.success ) {
				throw new Error(
					response.message || 'Failed to load scanned cookies'
				);
			}
			return {
				cookies: response.cookies || [],
				scanning_details: response.scanning_details || {
					success: true,
				},
			};
		},
		staleTime: 1000 * 60 * 5, // 5 minutes
	} );
};
