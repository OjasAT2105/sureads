import { useState, useEffect, useCallback } from '@wordpress/element';
import { ConsentContext } from './ConsentContext';
import { DEFAULT_CATEGORIES, STORAGE_KEYS } from '../../shared/utils/constants';
import { getPublicSettingsAPI } from '@/public/services/apis';

/**
 * Consent Provider Component
 * Manages consent state and provides methods to update consent preferences
 *
 * @param {Object} root0          - Props object
 * @param {*}      root0.children - Child elements
 *                                eslint-disable jsdoc/valid-types
 */
export const ConsentProvider = ( { children } ) => {
	const [ preferences, setPreferences ] = useState( {} );
	const [ categories, setCategories ] = useState( DEFAULT_CATEGORIES );
	const [ customCookies, setCustomCookies ] = useState( [] );
	const [ settings, setSettings ] = useState( {} );
	const [ isLoaded, setIsLoaded ] = useState( false );
	const [ showBanner, setShowBanner ] = useState( false );
	const [ showSettingsButton, setShowSettingsButton ] = useState( false );
	const [ showPreferencesModal, setShowPreferencesModal ] = useState( false );

	// Load settings on mount
	useEffect( () => {
		const fetchSettings = async () => {
			try {
				// Check if settings are available
				if ( ! window.surecookiePublicSettings ) {
					setIsLoaded( true );
					return;
				}

				const data = await getPublicSettingsAPI();
				if ( data.success && data.data ) {
					setSettings( data.data );
					setCategories(
						data.data.cookie_categories?.length > 0
							? data.data.cookie_categories
							: DEFAULT_CATEGORIES
					);
					setCustomCookies( data.data.custom_cookies || [] );
				}
			} catch ( error ) {
			} finally {
				setIsLoaded( true );
			}
		};

		fetchSettings();
	}, [] );

	// Initialize preferences
	useEffect( () => {
		if ( ! isLoaded ) {
			return;
		}

		const initialPreferences = {};
		categories.forEach( ( cat ) => {
			initialPreferences[ cat.id ] = cat.id === 'essential';
		} );

		// Load saved preferences
		const saved = localStorage.getItem( STORAGE_KEYS.PREFERENCES );
		if ( saved ) {
			try {
				const savedPrefs = JSON.parse( saved );
				categories.forEach( ( cat ) => {
					if ( cat.id === 'essential' ) {
						initialPreferences[ cat.id ] = true;
					} else if ( savedPrefs[ cat.id ] !== undefined ) {
						initialPreferences[ cat.id ] = savedPrefs[ cat.id ];
					}
				} );
			} catch ( error ) {
				// Use initial preferences
			}
		}

		setPreferences( initialPreferences );
	}, [ isLoaded, categories ] );

	// Toggle preference for a category
	const togglePreference = useCallback(
		( categoryId ) => {
			const category = categories.find(
				( cat ) => cat.id === categoryId
			);
			if ( category?.id === 'essential' ) {
				return;
			}

			setPreferences( ( prev ) => ( {
				...prev,
				[ categoryId ]: ! prev[ categoryId ],
			} ) );
		},
		[ categories ]
	);

	// Accept all cookies
	const acceptAll = useCallback( () => {
		const allAccepted = {};
		categories.forEach( ( cat ) => {
			allAccepted[ cat.id ] = true;
		} );
		setPreferences( allAccepted );
		localStorage.setItem(
			STORAGE_KEYS.PREFERENCES,
			JSON.stringify( allAccepted )
		);

		if ( window.surecookieManager ) {
			window.surecookieManager.saveConsent( allAccepted, 'accepted' );
		}

		setShowBanner( false );
		setShowSettingsButton( true );
	}, [ categories ] );

	// Reject all non-essential cookies
	const rejectAll = useCallback( () => {
		const essentialOnly = {};
		categories.forEach( ( cat ) => {
			essentialOnly[ cat.id ] = cat.id === 'essential';
		} );
		setPreferences( essentialOnly );
		localStorage.setItem(
			STORAGE_KEYS.PREFERENCES,
			JSON.stringify( essentialOnly )
		);

		if ( window.surecookieManager ) {
			window.surecookieManager.saveConsent( essentialOnly, 'declined' );
		}

		setShowBanner( false );
		setShowSettingsButton( true );
	}, [ categories ] );

	// Save current preferences
	const savePreferences = useCallback( () => {
		localStorage.setItem(
			STORAGE_KEYS.PREFERENCES,
			JSON.stringify( preferences )
		);

		if ( window.surecookieManager ) {
			window.surecookieManager.saveConsent(
				preferences,
				'partially_accepted'
			);
		}

		setShowBanner( false );
		setShowPreferencesModal( false );
		setShowSettingsButton( true );
	}, [ preferences ] );

	// Open preferences modal
	const openPreferencesModal = useCallback( () => {
		setShowBanner( false );
		setShowPreferencesModal( true );
	}, [] );

	// Close preferences modal
	const closePreferencesModal = useCallback( () => {
		setShowPreferencesModal( false );
		setShowSettingsButton( true );
	}, [] );

	// Reopen banner
	const reopenBanner = useCallback( () => {
		setShowSettingsButton( false );
		setShowBanner( true );
	}, [] );

	const value = {
		preferences,
		categories,
		customCookies,
		settings,
		isLoaded,
		showBanner,
		setShowBanner,
		showSettingsButton,
		setShowSettingsButton,
		showPreferencesModal,
		setShowPreferencesModal,
		togglePreference,
		acceptAll,
		rejectAll,
		savePreferences,
		openPreferencesModal,
		closePreferencesModal,
		reopenBanner,
	};

	return (
		<ConsentContext.Provider value={ value }>
			{ children }
		</ConsentContext.Provider>
	);
};

export default ConsentProvider;
