/**
 * Cookie Policy Page Query Hook
 *
 * Wraps `getPostByIdAPI` in TanStack Query so multiple consumers (CookiePolicy
 * settings tab + PreviewBanner) share one cache entry per post ID. Prevents
 * duplicate network requests when both surfaces are mounted for the same ID.
 */

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/admin/query/queryKeys';
import { getPostByIdAPI } from '@/admin/services/api';

/**
 * Hook for fetching a single Cookie Policy page by ID.
 *
 * Returns `null` when no ID is set. Server returns 404 for unknown /
 * unpublished / disallowed IDs — react-query surfaces that as `isError` so
 * callers can render a "previously selected page no longer exists" warning
 * without redundant error-handling code.
 *
 * @param {number} postId Post ID (0 / falsy = disabled).
 * @return {Object} Query result — `data` is `{ id, title, status, link }` or `null`.
 */
export const useCookiePolicyPage = ( postId ) => {
	const id = Number( postId ) || 0;

	return useQuery( {
		queryKey: queryKeys.cookiePolicyPage.detail( id ),
		queryFn: async () => {
			const response = await getPostByIdAPI( id );
			// Server wraps the post fields at the top level alongside `success: true`.
			// Normalise to just the post shape so consumers can read `.status`, `.title`, etc.
			return {
				id: response?.id,
				title: response?.title || '',
				status: response?.status,
				link: response?.link || '',
			};
		},
		enabled: id > 0,
		staleTime: 1000 * 60 * 5, // 5 minutes — titles rarely change during an edit session.
		retry: false, // A 404 from the server is a terminal signal, not a transient failure.
	} );
};
