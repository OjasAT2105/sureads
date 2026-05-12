import { useState, useCallback } from '@wordpress/element';
import { useQueryClient } from '@tanstack/react-query';
import { SettingsContext } from './SettingsContext';
import { useSettingsQuery, useSaveSettingsMutation } from '@/admin/query/hooks';
import { queryKeys } from '@/admin/query/queryKeys';

/**
 * Settings Provider Component
 * Manages settings state and provides methods to update settings
 * Uses TanStack Query for data fetching and caching
 *
 * @param {Object} root0          - Props object
 * @param {*}      root0.children - Child elements
 */
export const SettingsProvider = ( { children } ) => {
	const [ pendingChanges, setPendingChanges ] = useState( {} );
	const [ hasChanges, setHasChanges ] = useState( false );
	const queryClient = useQueryClient();

	// Use TanStack Query for loading settings (Requirement 3.1)
	const {
		data: settings = {},
		isLoading,
		isError,
		error,
		refetch,
	} = useSettingsQuery();

	// Use TanStack Query mutation for saving settings (Requirement 3.6)
	const saveSettingsMutation = useSaveSettingsMutation();

	/**
	 * Update a single setting
	 * Changes are stored locally until saveSettings() is called
	 *
	 * @param {string} key   - Setting key
	 * @param {*}      value - Setting value
	 */
	const updateSetting = useCallback( ( key, value ) => {
		setPendingChanges( ( prev ) => ( {
			...prev,
			[ key ]: value,
		} ) );

		setHasChanges( true );
	}, [] );

	/**
	 * Save all pending settings
	 * Uses TanStack Query mutation (Requirement 3.6)
	 *
	 * @return {Promise<Object>} Result with success and message
	 */
	const saveSettings = useCallback( async () => {
		if ( Object.keys( pendingChanges ).length === 0 ) {
			return { success: true, message: 'No changes to save' };
		}

		try {
			const response =
				await saveSettingsMutation.mutateAsync( pendingChanges );

			// Optimistically update the cache with pending changes before clearing
			queryClient.setQueryData(
				queryKeys.settings.detail(),
				( oldData ) => ( {
					...oldData,
					...pendingChanges,
				} )
			);

			// Clear pending changes on success
			setHasChanges( false );
			setPendingChanges( {} );

			// Dispatch event to notify other components
			if ( typeof window !== 'undefined' && window.dispatchEvent ) {
				const event = new CustomEvent( 'surecookie_settings_changed', {
					detail: pendingChanges,
				} );
				window.dispatchEvent( event );
			}

			const redirectUrl =
				response?.redirect_url || response?.data?.redirect_url;

			if ( redirectUrl ) {
				window.setTimeout( () => {
					window.location.href = redirectUrl;
				}, 2000 );
			}

			return {
				success: true,
				message: 'Settings saved',
				redirectUrl,
			};
		} catch ( err ) {
			if ( err.name === 'AbortError' ) {
				return {
					success: false,
					message: 'Request timed out. Please try again.',
				};
			}

			return {
				success: false,
				message: err.message || 'Network error occurred',
			};
		}
	}, [ pendingChanges, saveSettingsMutation, queryClient ] );

	/**
	 * Get current value of a setting (pending or saved)
	 *
	 * @param {string} key - Setting key
	 * @return {*} Current value
	 */
	const getCurrentValue = useCallback(
		( key ) => {
			return Object.hasOwn( pendingChanges, key )
				? pendingChanges[ key ]
				: settings[ key ];
		},
		[ pendingChanges, settings ]
	);

	/**
	 * Reload settings from server
	 * Uses TanStack Query refetch
	 */
	const reloadSettings = useCallback( async () => {
		try {
			await refetch();
		} catch ( err ) {}
	}, [ refetch ] );

	// Combine settings with pending changes for consumers
	const mergedSettings = {
		...settings,
		...pendingChanges,
	};

	const value = {
		settings: mergedSettings,
		hasChanges,
		isSaving: saveSettingsMutation.isPending,
		isLoading, // Requirement 3.2
		isLoaded: ! isLoading,
		isError, // Requirement 3.3
		error, // Requirement 3.3
		updateSetting, // Requirement 3.5
		saveSettings, // Requirement 3.5
		getCurrentValue,
		loadSettings: reloadSettings,
		refetch, // Expose refetch for manual refresh
	};

	return (
		<SettingsContext.Provider value={ value }>
			{ children }
		</SettingsContext.Provider>
	);
};

export default SettingsProvider;
