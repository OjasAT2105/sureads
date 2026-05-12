import {
	useState,
	useEffect,
	useCallback,
	useMemo,
	useRef,
} from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import SureCookieLogo from '@/shared/icons/SureCookieLogo';
import PreferencesModal from '../components/PreferencesModal';
import { __ } from '@wordpress/i18n';
import {
	getSureCookieLink,
	isAcceptAllVisible,
	filterButtonOrder,
} from '@/shared';

const PublicApp = () => {
	// Initial settings from localized script if available
	const initialSettings = useMemo(
		() => window.surecookiePublicSettings || {},
		[]
	);
	const settingsResolvers = useMemo( () => {
		const resolvers = applyFilters(
			'surecookie.publicSettingsResolvers',
			[]
		);
		if ( ! Array.isArray( resolvers ) ) {
			return [];
		}

		return resolvers.filter(
			( resolver ) => typeof resolver === 'function'
		);
	}, [] );
	const [ publicSettings, setPublicSettings ] = useState( initialSettings );

	// Public App State
	const [ showBanner, setShowBanner ] = useState( false );
	const [ showPreferencesModal, setShowPreferencesModal ] = useState( false );

	// Tracks which element triggered the preferences modal so focus can return on close
	const modalTriggerRef = useRef( null );
	// Ref to the always-mounted root element for ownerDocument access
	const rootRef = useRef( null );
	// Ref to the banner container for focus management
	const bannerRef = useRef( null );
	const [ isPublicSettingsInitialized, setIsPublicSettingsInitialized ] =
		useState( settingsResolvers.length === 0 );

	const settingsButtonEnabled = useMemo( () => {
		if ( publicSettings.show_settings_btn_enabled !== undefined ) {
			return Boolean( publicSettings.show_settings_btn_enabled );
		}
		// Global fallback if no law override
		return true;
	}, [ publicSettings.show_settings_btn_enabled ] );

	// Settings that might change dynamically (e.g. via events)
	const [ bannerEnabled, setBannerEnabled ] = useState(
		publicSettings.banner_enabled || publicSettings.enable_banner || false
	);

	// Static configuration from localized settings
	const messageHeading = publicSettings.message_heading || '';
	const messageDescription =
		publicSettings.message_description ??
		__(
			'This website uses cookies to enhance your browsing experience, personalize content, provide social media features, and analyze our traffic. You can review and manage your cookie settings at any time, or accept all cookies to proceed.',
			'surecookie'
		);

	const noticeType = publicSettings.notice_type || 'banner';
	const noticePosition = publicSettings.notice_position || 'bottom';
	const bannerWidth = publicSettings.banner_width || '650';

	// Convert WP locale (e.g. fr_FR) to BCP 47 (e.g. fr-FR) for the lang attribute.
	// Falls back to the <html lang> already set by WordPress if no locale is passed.
	const bannerLang = useMemo( () => {
		if ( publicSettings.locale ) {
			return publicSettings.locale.replace( '_', '-' );
		}
		return document.documentElement.lang || undefined;
	}, [ publicSettings.locale ] );

	// Use CSS variables from palette as primary source
	// CSS variables are injected via palette_root_css() in frontend.php
	const bannerBgColor = 'var(--surecookie-banner-background-color, #111827)';
	const textColor = 'var(--surecookie-banner-text-color, #374151)';
	const bannerLogo = publicSettings.banner_logo || '';

	const acceptAllEnabled = isAcceptAllVisible( publicSettings );

	const bannerAnimation = publicSettings.banner_animation || 'fade';

	// Button Texts
	const activeLawId = publicSettings.active_law_id;
	const consentModel = publicSettings.consent_model || 'opt-in';
	const isOptOut = consentModel === 'opt-out';

	const getButtonLabel = ( key, globalValue ) => {
		if ( publicSettings.button_labels?.[ key ] ) {
			return publicSettings.button_labels[ key ];
		}
		if ( activeLawId && publicSettings.law_default_labels?.[ key ] ) {
			return publicSettings.law_default_labels[ key ];
		}
		return globalValue;
	};

	const acceptBtnText = getButtonLabel(
		'accept',
		publicSettings.accept_btn_text
	);

	const acceptAllBtnText = getButtonLabel(
		'accept_all',
		publicSettings.accept_all_btn_text
	);

	const declineBtnText = getButtonLabel(
		'decline',
		publicSettings.decline_btn_text
	);

	const preferencesBtnText = getButtonLabel(
		'preferences',
		publicSettings.preferences_btn_text
	);

	// Button Order — stricter-wins: global accept_all_enabled always gates `accept_all`,
	// even when Pro supplies a per-region button_config via publicSettingsResolvers.
	const buttonOrder = useMemo( () => {
		let order;

		if (
			publicSettings.button_config &&
			Array.isArray( publicSettings.button_config )
		) {
			// Law-specific button configuration (array)
			order = publicSettings.button_config;
		} else if ( isOptOut && ! publicSettings.button_config ) {
			// Opt-out models (CCPA, custom opt-out): only accept and decline
			order = [ 'accept', 'decline' ];
		} else {
			order =
				publicSettings.button_order ||
				'accept_all,accept,preferences,decline';
		}

		return filterButtonOrder( order, { acceptAllEnabled } );
	}, [
		publicSettings.button_order,
		publicSettings.button_config,
		isOptOut,
		acceptAllEnabled,
	] );

	// Categories & Cookies
	const cookieCategories = useMemo(
		() => Object.values( publicSettings.cookie_categories || {} ),
		[ publicSettings.cookie_categories ]
	);
	const customCookies = useMemo(
		() => Object.values( publicSettings.custom_cookies || {} ),
		[ publicSettings.custom_cookies ]
	);
	const scannedCookies = useMemo(
		() => publicSettings.scanned_cookies || [],
		[ publicSettings.scanned_cookies ]
	);
	// Merge custom + scanned cookies, custom takes precedence (deduplication by name)
	const allCookiesForModal = useMemo( () => {
		const customCookieNames = new Set(
			customCookies.map( ( c ) => c.name )
		);
		const uniqueScanned = scannedCookies.filter(
			( c ) => ! customCookieNames.has( c.name )
		);
		return [ ...customCookies, ...uniqueScanned ];
	}, [ customCookies, scannedCookies ] );

	// Resolve additional public settings from registered resolvers before rendering consent UI.
	// Safety timeout ensures the banner shows with default settings if resolvers hang.
	useEffect( () => {
		if ( isPublicSettingsInitialized || settingsResolvers.length === 0 ) {
			return;
		}

		let isCancelled = false;

		const markInitialized = ( resolvedSettings = {} ) => {
			if ( isCancelled ) {
				return;
			}

			if ( Object.keys( resolvedSettings ).length > 0 ) {
				setPublicSettings( ( prev ) => ( {
					...prev,
					...resolvedSettings,
				} ) );

				if ( resolvedSettings.banner_enabled !== undefined ) {
					setBannerEnabled(
						Boolean( resolvedSettings.banner_enabled )
					);
				} else if ( resolvedSettings.enable_banner !== undefined ) {
					setBannerEnabled(
						Boolean( resolvedSettings.enable_banner )
					);
				}
			}

			setIsPublicSettingsInitialized( true );
		};

		const resolvePublicSettings = async () => {
			let resolvedSettings = {};

			for ( const resolver of settingsResolvers ) {
				try {
					const result = await resolver( {
						...initialSettings,
						...resolvedSettings,
					} );

					if ( result && typeof result === 'object' ) {
						resolvedSettings = {
							...resolvedSettings,
							...result,
						};
					}
				} catch ( error ) {
					// Continue with the next resolver when one fails.
				}
			}

			markInitialized( resolvedSettings );
		};

		resolvePublicSettings();

		// Fallback: if resolvers take longer than 4 seconds, show banner with default settings.
		const safetyTimeout = setTimeout( () => {
			if ( ! isCancelled ) {
				markInitialized();
			}
		}, 4000 );

		return () => {
			isCancelled = true;
			clearTimeout( safetyTimeout );
		};
	}, [ initialSettings, isPublicSettingsInitialized, settingsResolvers ] );

	// Separate useEffect to check consent after banner/public settings initialization.
	useEffect( () => {
		if ( ! isPublicSettingsInitialized ) {
			return;
		}

		if ( ! bannerEnabled ) {
			setShowBanner( false );
			return;
		}

		const syncBannerVisibility = () => {
			// Check if user has already given consent.
			if (
				window.surecookieManager &&
				window.surecookieManager.hasConsent()
			) {
				const hasExpiredCookies = checkForExpiredCookies();
				if ( hasExpiredCookies ) {
					setShowBanner( true );
					return;
				}

				setShowBanner( false );
			} else {
				setShowBanner( true );
			}
		};

		syncBannerVisibility();

		const handleVisibilityChange = () => {
			if ( ! document.hidden && bannerEnabled ) {
				if (
					window.surecookieManager &&
					window.surecookieManager.hasConsent()
				) {
					const hasExpiredCookies = checkForExpiredCookies();
					if ( hasExpiredCookies ) {
						setShowBanner( true );
					}
				}
			}
		};

		document.addEventListener( 'visibilitychange', handleVisibilityChange );

		return () => {
			document.removeEventListener(
				'visibilitychange',
				handleVisibilityChange
			);
		};
	}, [
		bannerEnabled,
		customCookies,
		settingsButtonEnabled,
		isPublicSettingsInitialized,
	] );

	// Add event listener for consent changes
	useEffect( () => {
		const handleConsentChange = ( event ) => {
			// Update UI based on consent change
			if ( event.detail ) {
				// User has given consent
				setShowBanner( false );
			} else if ( bannerEnabled ) {
				// Consent was cleared
				setShowBanner( true );
			}
		};

		// Listen for consent changes
		window.addEventListener( 'surecookie_changed', handleConsentChange );

		// Cleanup event listener
		return () => {
			window.removeEventListener(
				'surecookie_changed',
				handleConsentChange
			);
		};
	}, [ bannerEnabled ] );

	// Add event listener for settings changes
	useEffect( () => {
		const handleSettingsChange = ( event ) => {
			if ( event.detail && typeof event.detail === 'object' ) {
				setPublicSettings( ( prev ) => ( {
					...prev,
					...event.detail,
				} ) );

				if ( event.detail.banner_enabled !== undefined ) {
					setBannerEnabled( Boolean( event.detail.banner_enabled ) );
				}
			}
		};

		// Listen for settings changes
		window.addEventListener(
			'surecookie_settings_changed',
			handleSettingsChange
		);

		// Cleanup event listener
		return () => {
			window.removeEventListener(
				'surecookie_settings_changed',
				handleSettingsChange
			);
		};
	}, [] );

	// Add event listener for re-consent button trigger (shortcode / menu item)
	useEffect( () => {
		const handleOpenPreferences = () => {
			// Do not open re-consent UI when the banner is disabled for this visitor (e.g. geo rules).
			if ( ! bannerEnabled ) {
				return;
			}

			// Store the currently focused element so we can return focus on modal close
			modalTriggerRef.current =
				rootRef.current?.ownerDocument?.activeElement ?? null;

			// Opt-out: re-open the banner instead of preferences modal (no granular preferences needed).
			if ( isOptOut ) {
				setShowPreferencesModal( false );
				setShowBanner( true );
			} else {
				setShowBanner( false );
				setShowPreferencesModal( true );
			}
		};

		const handleReconsentClick = ( e ) => {
			// Early bail-out: skip traversal if no reconsent elements exist on the page.
			if ( ! document.querySelector( '[data-surecookie-reconsent]' ) ) {
				return;
			}
			const trigger = e.target.closest( '[data-surecookie-reconsent]' );
			if ( trigger ) {
				e.preventDefault();
				handleOpenPreferences();
			}
		};

		// Handle Space key on elements with role="button" (Enter is handled natively by <a>).
		const handleReconsentKeyDown = ( e ) => {
			if ( e.key !== ' ' ) {
				return;
			}
			if ( ! document.querySelector( '[data-surecookie-reconsent]' ) ) {
				return;
			}
			const trigger = e.target.closest( '[data-surecookie-reconsent]' );
			if ( trigger ) {
				e.preventDefault();
				handleOpenPreferences();
			}
		};

		document.addEventListener(
			'surecookie_open_preferences',
			handleOpenPreferences
		);
		document.addEventListener( 'click', handleReconsentClick );
		document.addEventListener( 'keydown', handleReconsentKeyDown );

		return () => {
			document.removeEventListener(
				'surecookie_open_preferences',
				handleOpenPreferences
			);
			document.removeEventListener( 'click', handleReconsentClick );
			document.removeEventListener( 'keydown', handleReconsentKeyDown );
		};
	}, [ isOptOut, bannerEnabled ] );

	// ESC closes banner; Tab/Shift+Tab loops focus within it (focus trap)
	useEffect( () => {
		if ( ! showBanner ) {
			return;
		}

		const handleBannerKeyDown = ( e ) => {
			if ( e.key === 'Escape' ) {
				e.preventDefault();
				setShowBanner( false );
				return;
			}

			if ( e.key !== 'Tab' ) {
				return;
			}

			const focusable = Array.from(
				bannerRef.current?.querySelectorAll(
					'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
				) ?? []
			);

			if ( focusable.length === 0 ) {
				return;
			}

			const first = focusable[ 0 ];
			const last = focusable[ focusable.length - 1 ];
			const active = bannerRef.current?.ownerDocument?.activeElement;

			if ( e.shiftKey ) {
				// Shift+Tab on first element (or outside) → jump to last
				if (
					active === first ||
					! bannerRef.current?.contains( active )
				) {
					e.preventDefault();
					last.focus();
				}
			} else if (
				active === last ||
				! bannerRef.current?.contains( active )
			) {
				// Tab on last element (or outside) → jump to first
				e.preventDefault();
				first.focus();
			}
		};

		document.addEventListener( 'keydown', handleBannerKeyDown );
		return () =>
			document.removeEventListener( 'keydown', handleBannerKeyDown );
	}, [ showBanner ] );

	// Focus the first action button on open so keyboard users can immediately
	// interact with the consent options. The dialog container has aria-labelledby
	// and aria-describedby so screen readers still announce the heading/description.
	useEffect( () => {
		if ( ! showBanner || ! bannerRef.current ) {
			return;
		}

		const timer = setTimeout( () => {
			const firstButton = bannerRef.current?.querySelector(
				'button:not([disabled])'
			);
			if ( firstButton ) {
				firstButton.focus();
			} else {
				bannerRef.current?.focus();
			}
		}, 100 );

		return () => clearTimeout( timer );
	}, [ showBanner ] );

	// When banner or preferences modal is open, hide background content from
	// screen readers. The preferences modal uses `inert` (fully blocks interaction),
	// while the banner uses `aria-hidden` (hides from assistive tech but keeps
	// pointer events active so content-blocker placeholder buttons stay clickable).
	// The existing focus trap already prevents keyboard Tab from leaving the banner.
	useEffect( () => {
		const root = rootRef.current;
		if ( ! root ) {
			return;
		}

		const ownerDoc = root.ownerDocument || document;
		const bodyChildren = Array.from( ownerDoc.body.children );
		const surecookieRoot = root.closest( '#surecookie-public-root' );

		bodyChildren.forEach( ( child ) => {
			if (
				child === surecookieRoot ||
				child.contains( surecookieRoot )
			) {
				return;
			}
			if ( showPreferencesModal ) {
				// Full modal — block all interaction.
				child.setAttribute( 'inert', '' );
				child.removeAttribute( 'aria-hidden' );
			} else if ( showBanner ) {
				// Banner — hide from screen readers but keep clickable.
				child.removeAttribute( 'inert' );
				child.setAttribute( 'aria-hidden', 'true' );
			} else {
				child.removeAttribute( 'inert' );
				child.removeAttribute( 'aria-hidden' );
			}
		} );

		return () => {
			bodyChildren.forEach( ( child ) => {
				child.removeAttribute( 'inert' );
				child.removeAttribute( 'aria-hidden' );
			} );
		};
	}, [ showBanner, showPreferencesModal ] );

	// Function to check for expired cookies
	const checkForExpiredCookies = () => {
		if ( ! customCookies || customCookies.length === 0 ) {
			return false;
		}

		// Get user's consent data
		const consentData = window.surecookieManager.getConsent();
		if ( ! consentData || ! consentData.preferences ) {
			return false;
		}

		const consentTimestamp = consentData.timestamp
			? new Date( consentData.timestamp )
			: null;
		const now = new Date();

		// Check if any custom cookies have expired since the user last gave consent.
		// Only trigger re-consent if the cookie expired AFTER the user consented
		// (meaning the user accepted it while it was still valid, and it has since expired).
		// Cookies that were already expired when the user last consented are ignored —
		// the user already acknowledged that state.
		for ( const cookie of customCookies ) {
			if ( cookie.expires ) {
				const expirationDate = new Date( cookie.expires );

				// Cookie must be expired now AND have expired after the user's last consent.
				const expiredAfterConsent =
					! consentTimestamp || expirationDate > consentTimestamp;

				if ( expirationDate < now && expiredAfterConsent ) {
					// Check if this cookie's category was accepted
					const categoryAccepted =
						consentData.preferences[ cookie.category ];
					if ( categoryAccepted ) {
						return true;
					}
				}
			}
		}

		return false;
	};

	const handleAccept = useCallback( () => {
		const preferences = {};

		// Opt-out model: accept means all cookies are accepted.
		if ( isOptOut ) {
			if ( cookieCategories && cookieCategories.length > 0 ) {
				cookieCategories.forEach( ( cat ) => {
					preferences[ cat.id ] = true;
				} );
			} else {
				preferences.essential = true;
				preferences.functional = true;
				preferences.analytics = true;
				preferences.marketing = true;
				preferences.uncategorized = true;
			}

			localStorage.setItem(
				'surecookie_preferences',
				JSON.stringify( preferences )
			);

			if ( window.surecookieManager ) {
				window.surecookieManager.saveConsent( preferences, 'accepted' );
			}
		} else {
			// "Only Essential" should always save essential=true and all other categories=false.
			if ( cookieCategories && cookieCategories.length > 0 ) {
				cookieCategories.forEach( ( cat ) => {
					preferences[ cat.id ] = cat.id === 'essential';
				} );
			} else {
				preferences.essential = true;
				preferences.functional = false;
				preferences.analytics = false;
				preferences.marketing = false;
				preferences.uncategorized = false;
			}

			localStorage.setItem(
				'surecookie_preferences',
				JSON.stringify( preferences )
			);

			if ( window.surecookieManager ) {
				window.surecookieManager.saveConsent(
					preferences,
					'partially_accepted'
				);
			}
		}

		// Hide banner, show floating button
		setShowBanner( false );
	}, [ cookieCategories, settingsButtonEnabled, isOptOut ] );

	const handleAcceptAll = useCallback( () => {
		// Defensive: the Accept All button should not be rendered when disabled,
		// but guard against DOM tampering / keyboard activation of a stale button.
		if ( ! acceptAllEnabled ) {
			return;
		}

		// Save consent - Accept ALL categories
		const preferences = {};

		// Enable ALL cookie categories using IDs for consistency
		if ( cookieCategories && cookieCategories.length > 0 ) {
			cookieCategories.forEach( ( cat ) => {
				preferences[ cat.id ] = true; // Accept everything using ID
			} );
		} else {
			// Fallback to default categories - all true
			preferences.essential = true;
			preferences.functional = true;
			preferences.analytics = true;
			preferences.marketing = true;
			preferences.uncategorized = true;
		}

		// Save preferences to localStorage so PreferencesModal will show them as enabled
		localStorage.setItem(
			'surecookie_preferences',
			JSON.stringify( preferences )
		);

		if ( window.surecookieManager ) {
			window.surecookieManager.saveConsent( preferences, 'accepted' );
		}

		// Hide banner, show floating button
		setShowBanner( false );
	}, [ acceptAllEnabled, cookieCategories, settingsButtonEnabled ] );

	const handleDecline = useCallback( () => {
		// Save consent - Decline means only essential (can't decline essential)
		const preferences = {};
		if ( cookieCategories && cookieCategories.length > 0 ) {
			cookieCategories.forEach( ( cat ) => {
				// For decline action, we only accept essential cookies
				// and explicitly set non-essential cookies to false
				if ( cat.id === 'essential' ) {
					preferences[ cat.id ] = true;
				} else {
					preferences[ cat.id ] = false;
				}
			} );
		} else {
			// Fallback to default categories
			preferences.essential = true;
			preferences.functional = false;
			preferences.analytics = false;
			preferences.marketing = false;
			preferences.uncategorized = false;
		}

		// Save preferences to localStorage so PreferencesModal will show the correct state
		localStorage.setItem(
			'surecookie_preferences',
			JSON.stringify( preferences )
		);

		if ( window.surecookieManager ) {
			window.surecookieManager.saveConsent( preferences, 'declined' );
		}

		// Hide banner
		setShowBanner( false );
	}, [ cookieCategories, settingsButtonEnabled ] );

	// Dedicated handler for Preferences button click
	const handlePreferencesClick = useCallback( ( e ) => {
		e.preventDefault();
		e.stopPropagation();
		// Store the focused element so focus can return when modal closes
		modalTriggerRef.current =
			rootRef.current?.ownerDocument?.activeElement ?? null;
		setShowBanner( false );
		setShowPreferencesModal( true );
	}, [] );

	// Handle modal close
	const handleModalClose = useCallback( () => {
		setShowPreferencesModal( false );

		// Return focus to the element that triggered the modal
		if ( modalTriggerRef.current ) {
			modalTriggerRef.current.focus();
			modalTriggerRef.current = null;
		}

		// If user has not given consent yet, show the banner again
		if (
			! window.surecookieManager ||
			! window.surecookieManager.hasConsent()
		) {
			setShowBanner( true );
		}
	}, [ settingsButtonEnabled ] );

	// Handle modal save
	const handleModalSave = useCallback(
		( /* preferences */ ) => {
			// Don't save consent again through ConsentManager since it's already saved in the modal
			// The modal already calls saveConsent when the user clicks Save Preferences

			setShowPreferencesModal( false );
			setShowBanner( false );
		},
		[ settingsButtonEnabled ]
	);

	// Always render the component, but conditionally show the banner based on bannerEnabled

	const getPositionStyles = () => {
		if ( noticeType === 'banner' ) {
			return noticePosition === 'top'
				? 'surecookie-banner-position-top'
				: 'surecookie-banner-position-bottom';
		}

		if ( noticeType === 'box' ) {
			const baseClass = 'surecookie-banner-position-box-base';
			switch ( noticePosition ) {
				case 'bottom-left':
					return `${ baseClass } surecookie-banner-position-bottom-left`;
				case 'bottom-center':
					return 'surecookie-banner-position-bottom-center';
				case 'bottom-right':
					return `${ baseClass } surecookie-banner-position-bottom-right`;
				case 'middle':
					return 'surecookie-banner-position-middle';
				default:
					return `${ baseClass } surecookie-banner-position-bottom-right`;
			}
		}

		if ( noticeType === 'popup' ) {
			return 'surecookie-banner-position-popup';
		}

		return 'surecookie-banner-position-bottom';
	};

	const getAnimationClasses = () => {
		if ( bannerAnimation === 'slide' ) {
			return 'surecookie-banner-animation-slide';
		}
		return 'surecookie-banner-animation-fade';
	};

	const getButtonStyles = ( txtColor, borderColor ) => {
		return {
			color: txtColor,
			...( borderColor && { borderColor } ),
		};
	};

	return (
		<div
			ref={ rootRef }
			className="surecookie-public-banner-wrapper surecookie-styles"
			style={ {
				// Only override CSS variables if individual settings are explicitly provided
				// Otherwise, use the palette CSS variables injected via palette_root_css()
				...( publicSettings.banner_bg_color && {
					'--surecookie-banner-background-color':
						publicSettings.banner_bg_color,
				} ),
				...( publicSettings.text_color && {
					'--surecookie-banner-text-color': publicSettings.text_color,
				} ),
				...( publicSettings.accept_btn_color && {
					'--surecookie-banner-primary-color':
						publicSettings.accept_btn_color,
				} ),
				...( publicSettings.accept_btn_hover_color && {
					'--surecookie-banner-primary-hover-color':
						publicSettings.accept_btn_hover_color,
				} ),
			} }
		>
			{ /* Banner - only show when showBanner is true AND bannerEnabled is true */ }
			{ bannerEnabled && showBanner && (
				<div
					ref={ bannerRef }
					role="dialog"
					aria-modal="true"
					lang={ bannerLang }
					tabIndex="-1"
					aria-labelledby={
						messageHeading ? 'surecookie-banner-heading' : undefined
					}
					aria-label={
						! messageHeading
							? __( 'Cookie Consent', 'surecookie' )
							: undefined
					}
					aria-describedby="surecookie-banner-description"
					style={ {
						backgroundColor: bannerBgColor,
						color: textColor,
						...( ( noticeType === 'box' ||
							noticeType === 'popup' ) && {
							width: `${ bannerWidth }px`,
						} ),
					} }
					className={ `surecookie-public-banner surecookie-banner surecookie-container-mobile surecookie-banner-container ${
						noticeType === 'banner'
							? 'surecookie-banner-container-banner'
							: bannerLogo
								? 'surecookie-banner-container-box-with-logo'
								: 'surecookie-banner-container-box'
					} ${ getPositionStyles() } ${ getAnimationClasses() }` }
					data-banner="true"
					data-dark-mode={
						! publicSettings.banner_bg_color ||
						publicSettings.banner_bg_color === '#111827' ||
						publicSettings.banner_bg_color === '#1f2937'
							? 'true'
							: 'false'
					}
				>
					<div
						className={ `surecookie-banner-inner ${
							noticeType === 'box'
								? 'surecookie-banner-inner-box'
								: 'surecookie-banner-inner-banner'
						}` }
						style={ {
							...( noticeType === 'box' && {
								maxWidth: `${ bannerWidth }px`,
							} ),
						} }
					>
						{ bannerLogo && (
							<div className="surecookie-banner-logo-wrapper">
								<img
									src={ bannerLogo }
									alt={ __( 'Banner logo', 'surecookie' ) }
									className="surecookie-banner-logo"
								/>
							</div>
						) }
						<div
							className={ `surecookie-content-mobile surecookie-banner-content ${
								noticeType === 'box'
									? 'surecookie-banner-content-box'
									: 'surecookie-banner-content-banner'
							}` }
						>
							<div className="surecookie-banner-text-wrapper">
								{ messageHeading && (
									<h3
										id="surecookie-banner-heading"
										className="surecookie-banner-heading"
										style={ {
											color: textColor,
										} }
									>
										{ messageHeading }
									</h3>
								) }
								<p
									id="surecookie-banner-description"
									className="surecookie-banner-description"
									style={ {
										color: textColor,
									} }
								>
									{ messageDescription }
								</p>
								{ noticeType === 'banner' &&
									! publicSettings.remove_branding && (
									<a
										href={ getSureCookieLink(
											'banner_branding'
										) }
										target="_blank"
										rel="noopener noreferrer"
										className="surecookie-branding-mobile surecookie-branding"
										tabIndex="-1"
										aria-label={ __(
											'Powered by SureCookie (opens in new tab)',
											'surecookie'
										) }
									>
										<span aria-hidden="true">
												Powered by
										</span>
										<SureCookieLogo
											width="10"
											height="12"
											aria-hidden={ true }
											focusable="false"
										/>
										<span aria-hidden="true">
												SureCookie
										</span>
									</a>
								) }
							</div>
							<div
								className={ `surecookie-buttons-mobile surecookie-banner-buttons ${
									noticeType === 'box'
										? 'surecookie-banner-buttons-box'
										: 'surecookie-banner-buttons-banner'
								}` }
							>
								{ ( () => {
									const buttons = {
										decline: (
											<button
												key="decline"
												type="button"
												className="surecookie-decline-btn surecookie-button-mobile surecookie-btn-base"
												onClick={ handleDecline }
												aria-label={ __(
													'Decline all non-essential cookies',
													'surecookie'
												) }
												style={ getButtonStyles(
													'#ffffff'
												) }
											>
												{ declineBtnText }
											</button>
										),
										preferences: (
											<button
												key="preferences"
												type="button"
												className="surecookie-preferences-btn surecookie-button-mobile surecookie-btn-base surecookie-btn-transparent surecookie-btn-font-semibold"
												onClick={
													handlePreferencesClick
												}
												aria-label={ __(
													'Manage cookie preferences',
													'surecookie'
												) }
												style={ getButtonStyles(
													'var(--surecookie-banner-text-color, ' +
														textColor +
														')'
												) }
											>
												{ preferencesBtnText }
											</button>
										),
										accept: (
											<button
												key="accept"
												type="button"
												className="surecookie-accept-btn surecookie-button-mobile surecookie-btn-base"
												onClick={ handleAccept }
												aria-label={ __(
													'Accept only essential cookies',
													'surecookie'
												) }
												style={ getButtonStyles(
													'#ffffff'
												) }
											>
												{ acceptBtnText }
											</button>
										),
										accept_all: acceptAllEnabled ? (
											<button
												key="accept_all"
												type="button"
												className="surecookie-accept-all-btn surecookie-button-mobile surecookie-btn-base"
												onClick={ handleAcceptAll }
												aria-label={ __(
													'Accept all cookies',
													'surecookie'
												) }
												style={ getButtonStyles(
													'#ffffff'
												) }
											>
												{ acceptAllBtnText }
											</button>
										) : null,
									};
									// Render buttons in the configured order
									const renderedButtons = buttonOrder
										.map(
											( buttonType ) =>
												buttons[ buttonType ]
										)
										.filter( Boolean );

									if (
										noticeType !== 'banner' &&
										! publicSettings.remove_branding
									) {
										return [
											...renderedButtons,
											<a
												key="branding"
												href={ getSureCookieLink(
													'preferences_modal_branding'
												) }
												target="_blank"
												rel="noopener noreferrer"
												className="surecookie-branding-mobile surecookie-branding"
												aria-label={ __(
													'Powered by SureCookie (opens in new tab)',
													'surecookie'
												) }
											>
												<span aria-hidden="true">
													{ __(
														'Powered by',
														'surecookie'
													) }
												</span>
												<SureCookieLogo
													width="10"
													height="12"
													aria-hidden={ true }
													focusable="false"
												/>
												<span aria-hidden="true">
													SureCookie
												</span>
											</a>,
										];
									}

									return renderedButtons;
								} )() }
							</div>
						</div>
					</div>
				</div>
			) }

			{ /* Floating Widget — rendered by Pro via filter; wait for settings to resolve */ }
			{ isPublicSettingsInitialized &&
				bannerEnabled &&
				applyFilters( 'surecookie.floatingWidget', null, {
					publicSettings,
					showBanner,
					bannerEnabled,
				} ) }

			{ /* Preferences Modal */ }
			<PreferencesModal
				isOpen={ showPreferencesModal }
				onClose={ handleModalClose }
				onSave={ handleModalSave }
				settings={ {
					// Pass actual individual settings, not computed values with CSS variables
					// This allows the modal to properly use CSS variables from palette
					banner_bg_color: publicSettings.banner_bg_color,
					text_color: publicSettings.text_color,
					accept_btn_color: publicSettings.accept_btn_color,
					accept_btn_text_color: '#ffffff',
					decline_btn_color: publicSettings.decline_btn_color,
					decline_btn_text_color: '#ffffff',
					preferences_btn_text_color: publicSettings.text_color,
					decline_btn_border_color:
						publicSettings.decline_btn_border_color,
					cookie_categories: cookieCategories,
					custom_cookies: allCookiesForModal,
					remove_branding: publicSettings.remove_branding,
				} }
			/>
		</div>
	);
};

export default PublicApp;
