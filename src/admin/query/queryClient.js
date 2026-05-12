/**
 * TanStack Query Client Configuration
 *
 * Centralized QueryClient singleton with default options for:
 * - Stale time: 1 minute default
 * - Garbage collection time: 10 minutes
 * - Retry policy: 2 retries with exponential backoff
 */

import { QueryClient } from '@tanstack/react-query';

/**
 * QueryClient singleton with default configuration
 */
export const queryClient = new QueryClient( {
	defaultOptions: {
		queries: {
			// Default stale time: 1 minute
			staleTime: 1000 * 60,
			// Garbage collection time: 10 minutes (Requirement 9.5)
			gcTime: 1000 * 60 * 10,
			// Retry 2 times on failure
			retry: 2,
			// Exponential backoff: 1s, 2s, max 30s
			retryDelay: ( attemptIndex ) =>
				Math.min( 1000 * 2 ** attemptIndex, 30000 ),
			// Disable refetch on window focus for WordPress admin
			refetchOnWindowFocus: false,
		},
		mutations: {
			// Retry mutations once
			retry: 1,
		},
	},
} );
