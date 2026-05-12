/**
 * Scan Status Query Hook
 *
 * Provides TanStack Query hook for fetching and polling scan status.
 * Uses adaptive polling intervals and smart stuck detection based on progress changes.
 */

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/admin/query/queryKeys';
import { getScanStatusAPI } from '@/admin/services';

/**
 * Threshold in seconds of no progress change after which a scan is considered stuck.
 * Uses server-computed `seconds_since_last_progress` to avoid client/server clock skew.
 */
const SCAN_STUCK_THRESHOLD = 300; // 5 minutes without progress change.

/**
 * Phase- and age-aware polling for scan status:
 * - 0–2 min: 3 s during capturing/analyzing, 6 s otherwise
 * - 2–10 min: 5 s active, 10 s otherwise
 * - 10+ min: 20 s (back-off safeguard)
 *
 * Stuck detection: flagged when server's `seconds_since_last_progress` ≥ 300 s.
 *
 * @param {Object}  options         Query options
 * @param {boolean} options.enabled Whether the query should run (default: true)
 * @return {Object} Query result with data including progress, error_details, isStuck
 */
export const useScanStatus = ( { enabled = true } = {} ) => {
	return useQuery( {
		queryKey: queryKeys.siteScanner.status(),
		queryFn: async () => {
			const response = await getScanStatusAPI();
			if ( ! response.success ) {
				throw new Error(
					response.message || 'Failed to fetch scan status'
				);
			}

			const data = response.data || {
				in_progress: false,
				status: 'idle',
				message: 'No active scan',
			};

			// Smart stuck detection: uses server-computed seconds_since_last_progress to avoid client/server clock skew issues.
			let isStuck = false;
			if (
				data.in_progress &&
				typeof data.seconds_since_last_progress === 'number'
			) {
				isStuck =
					data.seconds_since_last_progress >= SCAN_STUCK_THRESHOLD;
			}

			return {
				...data,
				isStuck,
			};
		},
		// Phase-aware adaptive polling: tight (3 s) during the active phases
		// users care about (capture + cookie analysis) and looser (6 s) during
		// wait phases. Long-running scans back off to protect the SaaS.
		refetchInterval: ( query ) => {
			const data = query.state.data;
			if ( ! data?.in_progress ) {
				return false;
			}
			const phase = data?.progress?.current_phase;
			const elapsed = data.elapsed || 0;
			const isActivePhase =
				phase === 'capturing' || phase === 'analyzing';

			if ( elapsed >= 600 ) {
				return 20000; // 10+ min: back off hard
			}
			if ( elapsed >= 120 ) {
				return isActivePhase ? 5000 : 10000; // 2–10 min
			}
			return isActivePhase ? 3000 : 6000; // First 2 min
		},
		// Always keep data fresh during polling
		staleTime: 0,
		// Enable/disable query based on prop
		enabled,
		// Retry on error (network issues)
		retry: 3,
		retryDelay: ( attemptIndex ) =>
			Math.min( 1000 * 2 ** attemptIndex, 10000 ),
	} );
};
