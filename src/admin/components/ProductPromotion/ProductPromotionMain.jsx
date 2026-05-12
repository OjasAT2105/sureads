import { __ } from '@wordpress/i18n';
import { useState, useEffect, useMemo } from '@wordpress/element';
import { Loader, Skeleton } from '@bsf/force-ui';
import {
	useInstallActivatePlugin,
	useActivatePlugin,
	useGetPromotionalPlugins,
} from '@/admin/query';
import ProductPromotion from './ProductPromotion';

const ProductPromotionMain = () => {
	const [ currentProduct, setCurrentProduct ] = useState( null );
	const [ isLoading, setIsLoading ] = useState( true );
	const installActivateMutation = useInstallActivatePlugin();
	const activateMutation = useActivatePlugin();
	const { data: promotionalData } = useGetPromotionalPlugins();

	// Get promotional plugins and shuffle ID from localized data
	const promotionalPlugins =
		window.surecookieAdminData?.promotionalPlugins || {};
	const shuffleId = window.surecookieAdminData?.promotionalShuffleId ?? 0;
	const pluginEntries = useMemo(
		() => Object.entries( promotionalPlugins ),
		[ promotionalPlugins ]
	);

	// Select product based on server-side shuffle ID
	useEffect( () => {
		if ( Object.keys( promotionalPlugins ).length > 0 ) {
			const selectedIndex = shuffleId % pluginEntries.length;
			const [ pluginPath, pluginData ] = pluginEntries[ selectedIndex ];

			setCurrentProduct( {
				pluginPath,
				...pluginData,
			} );
			setIsLoading( false );
		} else {
			setIsLoading( false );
		}
	}, [ promotionalPlugins, shuffleId ] );

	// Update current product status when promotional data changes
	useEffect( () => {
		if ( promotionalData?.plugins && currentProduct ) {
			const updatedPluginData =
				promotionalData.plugins[ currentProduct.pluginPath ];
			if ( updatedPluginData ) {
				setCurrentProduct( ( prev ) => ( {
					...prev,
					status: updatedPluginData.status,
				} ) );
			}
		}
	}, [ promotionalData, currentProduct?.pluginPath ] );

	if ( ! currentProduct || ! pluginEntries.length ) {
		return null;
	}

	const { pluginPath, status, name, description, bannerImage } =
		currentProduct;

	const getButtonConfig = () => {
		const isProcessing =
			installActivateMutation.isPending || activateMutation.isPending;

		switch ( status ) {
			case 'not-installed':
				return {
					label: __( 'Install and Activate', 'surecookie' ),
					onClick: () => installActivateMutation.mutate( pluginPath ),
					className: isProcessing ? 'opacity-50' : '',
					icon: isProcessing ? <Loader size="sm" /> : null,
				};
			case 'inactive':
				return {
					label: __( 'Activate', 'surecookie' ),
					onClick: () => activateMutation.mutate( pluginPath ),
					className: isProcessing ? 'opacity-50' : '',
					icon: isProcessing ? <Loader size="sm" /> : null,
				};
			case 'active':
				return {
					label: __( 'Activated', 'surecookie' ),
					onClick: () => {},
					className: 'opacity-50',
				};
			default:
				return {
					label: __( 'Install and Activate', 'surecookie' ),
					onClick: () => installActivateMutation.mutate( pluginPath ),
					className: isProcessing ? 'opacity-50' : '',
					icon: isProcessing ? <Loader size="sm" /> : null,
				};
		}
	};

	const buttonConfig = getButtonConfig();

	return (
		<ProductPromotion
			title={ name }
			description={ description }
			bannerImage={ bannerImage }
			installButtonProps={ buttonConfig }
			renderInstallButton={
				isLoading && <Skeleton className="h-8 w-32" />
			}
		/>
	);
};

export default ProductPromotionMain;
