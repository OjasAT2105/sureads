/**
 * Consent Logs Query Hook
 *
 * Provides TanStack Query hooks for fetching consent logs with pagination
 * and chart data transformation.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { __, _n, sprintf } from '@wordpress/i18n';
import { queryKeys } from '@/admin/query/queryKeys';
import {
	getConsentLogsAPI,
	deleteConsentLogAPI,
	getUniqueCountriesAPI,
} from '@/admin/services';
import { toast } from '@bsf/force-ui';

/**
 * Process consent logs into chart data format
 * Aggregates logs by status for pie chart display
 *
 * @param {Object} data               - Consent logs chart data
 * @param {number} data.totalAccepted - Total number of accepted consent logs
 * @param {number} data.totalDeclined - Total number of declined consent logs
 * @param {number} data.totalPartial  - Total number of partially accepted consent logs
 * @return {Array} Chart data with fill, name, and count properties
 */
const processChartData = ( { totalAccepted, totalDeclined, totalPartial } ) => {
	return [
		{
			fill: '#377A00',
			name: __( 'Accepted', 'surecookie' ),
			count: totalAccepted || 0,
		},
		{
			fill: '#FBBF24',
			name: __( 'Partially Accepted', 'surecookie' ),
			count: totalPartial || 0,
		},
		{
			fill: '#F97316',
			name: __( 'Declined', 'surecookie' ),
			count: totalDeclined || 0,
		},
	];
};

/**
 * Hook for fetching consent logs with pagination and filters
 *
 * @param {Object}  options         - Query options
 * @param {number}  options.page    - Page number (default: 1)
 * @param {number}  options.perPage - Items per page (default: 50)
 * @param {boolean} options.enabled - Whether the query should run (default: true)
 * @param {Object}  options.filters - Filter options (search, action, country)
 * @return {Object} Query result with logs, total, chartData, isLoading, isError, error, refetch
 */
export const useConsentLogs = ( {
	page = 1,
	perPage = 50,
	enabled = true,
	filters = {},
} = {} ) => {
	return useQuery( {
		queryKey: queryKeys.consentLogs.list( { page, perPage, filters } ),
		queryFn: async () => {
			const response = await getConsentLogsAPI( page, perPage, filters );
			if ( ! response.success ) {
				throw new Error(
					response.data ||
						__( 'Failed to load consent logs', 'surecookie' )
				);
			}
			return response.data;
		},
		enabled,
		staleTime: 1000 * 60, // 1 minute
		select: ( data ) => ( {
			logs: data?.logs || [],
			total: data?.count?.total || 0,
			chartData: processChartData( {
				totalAccepted: data?.count?.total_accepted,
				totalDeclined: data?.count?.total_declined,
				totalPartial: data?.count?.total_partial,
			} ),
		} ),
	} );
};

export { processChartData };

/**
 * Hook for deleting consent log(s) - handles both single and bulk deletion
 *
 * @param {Object}   options            - Mutation options
 * @param {Function} options.onNavigate - Callback to navigate to target page
 * @return {Object} Mutation result with delete function, isLoading, isError, error
 */
export const useDeleteConsentLog = ( { onNavigate } = {} ) => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( { logIds, context } ) => {
			const response = await deleteConsentLogAPI( logIds );
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						sprintf(
							// translators: %s: log/logs
							__( 'Failed to delete consent %s', 'surecookie' ),
							_n(
								'log',
								'logs',
								Array.isArray( logIds ) ? logIds.length : 1,
								'surecookie'
							)
						)
				);
			}
			return { data: response, context };
		},
		onSuccess: ( { context, data } ) => {
			// Navigate to target page before invalidation
			if ( context?.targetPage && onNavigate ) {
				onNavigate( context.targetPage );
			}

			// Invalidate all consent logs queries to ensure dashboard and other components show updated data
			queryClient.invalidateQueries( {
				queryKey: queryKeys.consentLogs.all,
			} );

			toast.success(
				sprintf(
					// translators: %s: log/logs
					__( 'Successfully deleted consent %s', 'surecookie' ),
					_n( 'log', 'logs', data?.deleted ?? 1, 'surecookie' )
				)
			);
		},
		onError: ( error ) => {
			toast.error(
				error.message ||
					__( 'Failed to delete consent log', 'surecookie' )
			);
		},
	} );
};

/**
 * Hook for fetching unique countries from consent logs
 *
 * @return {Object} Query result with countries, isLoading, isError, error
 */
export const useUniqueCountries = () => {
	return useQuery( {
		queryKey: queryKeys.consentLogs.uniqueCountries,
		queryFn: async () => {
			const response = await getUniqueCountriesAPI();
			if ( ! response.success ) {
				throw new Error(
					response.message ||
						__( 'Failed to load countries', 'surecookie' )
				);
			}
			return response.countries || [];
		},
		staleTime: 1000 * 60 * 5, // 5 minutes - countries don't change often
	} );
};
