/**
 * Scan Quota Query Hook
 *
 * Cache-first read of the plugin REST endpoint /surecookie/v1/site-scanner/quota.
 * `refresh()` busts both the React Query cache and the server-side cache so
 * the "Refresh limits" CTA can re-check after add-on purchases.
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/admin/query/queryKeys';
import { getScanQuotaAPI } from '@/admin/services';

/**
 * SaaS error codes that mean the user's session/license actually changed —
 * anything else (5xx, JSON parse, throttle) is treated as a transient hiccup
 * by the consumer and the cached quota stays as the banner's source.
 */
export const AUTH_ERROR_CODES = [
	'auth_required',
	'auth_token_invalid',
	'license_verification_failed',
	'user_verification_failed',
];

/**
 * Hook for fetching the daily scan quota.
 *
 * @return {{
 *   quota: Object|null,
 *   plan: string|null,
 *   errorCode: string|null,
 *   isLoading: boolean,
 *   isRefreshing: boolean,
 *   refresh: Function,
 * }} Live quota + flags + refresh().
 */
export const useScanQuota = () => {
	const queryClient = useQueryClient();
	const queryKey = queryKeys.siteScanner.quota();

	const query = useQuery( {
		queryKey,
		queryFn: async () => {
			const response = await getScanQuotaAPI( { refresh: false } );
			return response?.data || null;
		},
		// Pairs with the plugin transient (10 min) so most reads stay client-side.
		staleTime: 5 * 60 * 1000,
		retry: 2,
	} );

	// Route the manual refresh through fetchQuery so query.isFetching flips
	// (drives `isRefreshing` and the disabled-while-loading button state)
	// and TanStack dedups concurrent clicks.
	const refresh = () =>
		queryClient.fetchQuery( {
			queryKey,
			queryFn: async () => {
				const response = await getScanQuotaAPI( { refresh: true } );
				return response?.data || null;
			},
			staleTime: 0,
		} );

	const data = query.data;
	// When the plugin REST endpoint reports an HTTP error from the SaaS,
	// the server-side cache has already been invalidated. Hide the stale
	// banner (`quota: null`) instead of letting old numbers linger.
	const hasError = data && data.fresh === false && !! data.error_code;
	const quota =
		hasError || ! data?.quota || ! Object.keys( data.quota ).length
			? null
			: data.quota;

	return {
		quota,
		plan: data?.plan || null,
		errorCode: hasError ? data.error_code : null,
		isLoading: query.isLoading,
		isRefreshing: query.isFetching && ! query.isLoading,
		refresh,
	};
};
