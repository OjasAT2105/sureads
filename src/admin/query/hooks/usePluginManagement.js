/**
 * Plugin management hooks for promotional plugins
 */

import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/admin/query/queryKeys';
import { toast } from '@bsf/force-ui';

/**
 * Get promotional plugins data
 */
export const useGetPromotionalPlugins = () => {
	return useQuery( {
		queryKey: queryKeys.pluginManagement.promotional(),
		queryFn: async () => {
			return await apiFetch( {
				path: '/surecookie/v1/plugin/get-promotions',
				method: 'GET',
			} );
		},
		staleTime: 1000 * 60 * 5, // 5 minutes
	} );
};

/**
 * Install and activate plugin
 */
export const useInstallActivatePlugin = () => {
	const queryClient = useQueryClient();
	return useMutation( {
		mutationFn: async ( pluginPath ) => {
			// Extract plugin slug from path
			const pluginSlug = pluginPath.split( '/' )[ 0 ];

			if ( ! wp.updates ) {
				throw new Error(
					__( 'WordPress updates API not available.', 'surecookie' )
				);
			}

			// Install plugin using wp.updates
			return new Promise( ( resolve, reject ) => {
				wp.updates.installPlugin( {
					slug: pluginSlug,
					success: () => {
						// After installation, activate the plugin
						apiFetch( {
							path: `/surecookie/v1/plugin/activate`,
							method: 'POST',
							data: {
								plugin_path: pluginPath,
							},
						} )
							.then( ( activateResponse ) => {
								if ( ! activateResponse.success ) {
									reject(
										new Error(
											activateResponse.message ||
												__(
													'Plugin activation failed.',
													'surecookie'
												)
										)
									);
								} else {
									resolve( activateResponse );
								}
							} )
							.catch( ( error ) => {
								reject(
									new Error(
										error.message ||
											__(
												'Plugin activation failed.',
												'surecookie'
											)
									)
								);
							} );
					},
					error: ( error ) => {
						reject(
							new Error(
								error.errorMessage ||
									__(
										'Plugin installation failed.',
										'surecookie'
									)
							)
						);
					},
				} );
			} );
		},
		onSuccess: () => {
			queryClient.invalidateQueries( {
				queryKey: queryKeys.pluginManagement.promotional(),
			} );
			toast.success(
				__(
					'Plugin installed and activated successfully.',
					'surecookie'
				)
			);
		},
		onError: ( error ) => {
			toast.error(
				error.message ||
					__( 'Failed to install and activate plugin.', 'surecookie' )
			);
		},
	} );
};

/**
 * Activate plugin
 */
export const useActivatePlugin = () => {
	const queryClient = useQueryClient();
	return useMutation( {
		mutationFn: async ( pluginPath ) => {
			const response = await apiFetch( {
				path: `/surecookie/v1/plugin/activate`,
				method: 'POST',
				data: {
					plugin_path: pluginPath,
				},
			} );
			if ( ! response.success ) {
				throw response;
			}
			return response;
		},
		onSuccess: () => {
			queryClient.invalidateQueries( {
				queryKey: queryKeys.pluginManagement.promotional(),
			} );
			toast.success(
				__( 'Plugin activated successfully.', 'surecookie' )
			);
		},
		onError: ( error ) => {
			toast.error(
				error.message ||
					__( 'Failed to activate plugin.', 'surecookie' )
			);
		},
	} );
};
