/**
 * Cancel Scan Mutation Hook
 *
 * Provides a TanStack Query mutation hook for cancelling an active scan.
 * Automatically invalidates scan status on success.
 */

import { __ } from '@wordpress/i18n';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@bsf/force-ui';
import { queryKeys } from '@/admin/query/queryKeys';
import { cancelScanAPI } from '@/admin/services';

/**
 * Hook for cancelling an active scan
 *
 * @return {Object} Mutation result with mutate, mutateAsync, isPending, etc.
 */
export const useCancelScan = () => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: cancelScanAPI,
		onSuccess: () => {
			toast.success( __( 'Scan cancelled.', 'surecookie' ) );
			queryClient.invalidateQueries( {
				queryKey: queryKeys.siteScanner.status(),
			} );
		},
		onError: () => {
			toast.error( __( 'Failed to cancel scan.', 'surecookie' ) );
		},
	} );
};
