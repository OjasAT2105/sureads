/**
 * Settings Query Hook
 *
 * Provides TanStack Query hooks for loading and saving settings.
 * Replaces manual fetch/useEffect patterns with cached, reactive data fetching.
 */

import { __ } from '@wordpress/i18n';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/admin/query/queryKeys';
import { getSettingsAPI, updateSettingsAPI } from '@/admin/services';

/**
 * Process raw settings from server
 * Converts string booleans and ensures proper defaults
 *
 * @param {Object} rawSettings - Raw settings object from server
 * @return {Object} Processed settings with proper types
 */
const processSettings = ( rawSettings ) => {
	if ( ! rawSettings ) {
		return {};
	}

	const processedSettings = { ...rawSettings };

	// Convert boolean values
	if ( typeof processedSettings.preview_enabled === 'string' ) {
		processedSettings.preview_enabled =
			processedSettings.preview_enabled === '1' ||
			processedSettings.preview_enabled === 'true' ||
			processedSettings.preview_enabled === true;
	} else if ( typeof processedSettings.preview_enabled !== 'boolean' ) {
		processedSettings.preview_enabled = false;
	}

	// Ensure banner_design_template has a value
	if ( ! processedSettings.banner_design_template ) {
		processedSettings.banner_design_template = 'default';
	}

	// Ensure all other values are strings (not null/undefined)
	Object.keys( processedSettings ).forEach( ( key ) => {
		if ( key === 'banner_design_template' ) {
			return;
		}

		if (
			processedSettings[ key ] === null ||
			processedSettings[ key ] === undefined
		) {
			if (
				! (
					Array.isArray( processedSettings[ key ] ) ||
					typeof processedSettings[ key ] === 'object'
				)
			) {
				processedSettings[ key ] = '';
			}
		}
	} );

	return processedSettings;
};

/**
 * Hook for loading settings with TanStack Query
 *
 * @return {Object} Query result with data, isLoading, isError, error, refetch
 */
export const useSettingsQuery = () => {
	return useQuery( {
		queryKey: queryKeys.settings.detail(),
		queryFn: async () => {
			const response = await getSettingsAPI();
			if ( ! response.success ) {
				throw new Error(
					response.data ||
						__( 'Failed to load settings', 'surecookie' )
				);
			}
			return response.data;
		},
		staleTime: 1000 * 60 * 5, // 5 minutes
		select: processSettings,
	} );
};

/**
 * Hook for saving settings with TanStack Query mutation
 * Invalidates settings cache on successful save
 *
 * @return {Object} Mutation result with mutate, mutateAsync, isLoading, isError, error
 */
export const useSaveSettingsMutation = () => {
	const queryClient = useQueryClient();

	return useMutation( {
		mutationFn: async ( settings ) => {
			const response = await updateSettingsAPI( settings );
			if ( ! response.success ) {
				throw new Error(
					response.data ||
						__( 'Failed to save settings', 'surecookie' )
				);
			}
			return response;
		},
		onSuccess: () => {
			// Invalidate settings cache to trigger refetch
			queryClient.invalidateQueries( {
				queryKey: queryKeys.settings.all,
			} );
		},
	} );
};
