import { useState, useEffect, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { InfoIcon, XIcon } from 'lucide-react';
import SureCookieLogo from '../../shared/icons/SureCookieLogo';
import { useSettings } from '@/contexts/SettingsContext';
import PreferencesModal from '../PreferencesModal';
import { Notice } from '@/shared';
import { Tooltip } from '@/components';
import { cn, filterButtonOrder } from '@/shared/utils';
import { COLOR_PALETTES } from '@/shared/utils/constants';
import { useScannedCookies, useCookiePolicyPage } from '@/admin/query/hooks';

const PreviewBanner = ( { isVisible, onClose } ) => {
	const [ showPreferencesModal, setShowPreferencesModal ] = useState( false );
	const [ showBanner, setShowBanner ] = useState( true );
	const { getCurrentValue, isLoaded } = useSettings();
	const previewEnabled = isVisible;
	const customCSS = getCurrentValue( 'custom_css' ) || '';

	const messageHeading =
		getCurrentValue( 'message_heading' ) || 'Cookie Notice';
	const messageDescription =
		getCurrentValue( 'message_description' ) ??
		'This website uses cookies to enhance your browsing experience, personalize content, provide social media features, and analyze our traffic. You can review and manage your cookie settings at any time, or accept all cookies to proceed.';
	const noticeType = getCurrentValue( 'notice_type' ) || 'banner';
	const noticePosition = getCurrentValue( 'notice_position' ) || 'bottom';

	// Get selected palette
	const selectedPaletteId = getCurrentValue( 'color_palette' ) || 'default';
	const activePalette =
		COLOR_PALETTES.find( ( p ) => p.id === selectedPaletteId ) ||
		COLOR_PALETTES[ 0 ];

	// Use colors from palette, fallback to settings or defaults if needed
	const bannerBgColor =
		activePalette?.bgColor ||
		getCurrentValue( 'banner_bg_color' ) ||
		'#111827';
	const bannerWidth = getCurrentValue( 'banner_width' ) || '600';
	const textColor =
		activePalette?.textColor ||
		getCurrentValue( 'text_color' ) ||
		'#374151';
	const bannerLogo = getCurrentValue( 'banner_logo' ) || '';
	const acceptBtnColor =
		activePalette?.acceptButton ||
		getCurrentValue( 'accept_btn_color' ) ||
		'#2563eb';
	const acceptBtnHoverColor =
		activePalette?.acceptButtonHover ||
		getCurrentValue( 'accept_btn_hover_color' ) ||
		'#1d4ed8';
	const declineBtnColor =
		activePalette?.declineButton ||
		getCurrentValue( 'decline_btn_color' ) ||
		'transparent';

	const acceptAllEnabled = getCurrentValue( 'accept_all_enabled' ) || false;
	const removeBranding = getCurrentValue( 'remove_branding' ) || false;

	// Cookie policy page — shared react-query cache with the CookiePolicy tab.
	// Only show the link for published posts to match frontend PHP behaviour.
	const cookiePolicyPageId = getCurrentValue( 'cookie_policy_page_id' ) || 0;
	const { data: cookiePolicyPost } =
		useCookiePolicyPage( cookiePolicyPageId );
	const cookiePolicyPageData =
		cookiePolicyPost && cookiePolicyPost.status === 'publish'
			? {
				url: cookiePolicyPost.link || '',
				title: cookiePolicyPost.title || '',
			  }
			: null;

	const bannerAnimation = getCurrentValue( 'banner_animation' ) || 'fade';

	// Button properties
	const acceptBtnText =
		getCurrentValue( 'accept_btn_text' ) || 'Only Essential';
	const acceptAllBtnText =
		getCurrentValue( 'accept_all_btn_text' ) || 'Accept All';

	const declineBtnText = getCurrentValue( 'decline_btn_text' ) || 'Decline';
	const preferencesBtnText =
		getCurrentValue( 'preferences_btn_text' ) || 'Preferences';

	const preferencesModalHeading =
		getCurrentValue( 'preferences_modal_heading' ) || '';
	const preferencesModalDescription =
		getCurrentValue( 'preferences_modal_description' ) || '';

	// Cookie categories
	const cookieCategories = getCurrentValue( 'cookie_categories' ) || [];
	// Custom cookies
	const customCookies = getCurrentValue( 'custom_cookies' ) || []; // Get custom cookies

	// Scanned cookies (via admin API)
	const { data: scannedData } = useScannedCookies();
	const allScannedCookies = useMemo( () => {
		const categories = scannedData?.cookies || [];
		const flat = [];
		categories.forEach( ( categoryGroup ) => {
			( categoryGroup.cookies || [] ).forEach( ( cookie ) => {
				flat.push( {
					...cookie,
					category: categoryGroup.id,
					type: 'scanned',
				} );
			} );
		} );
		return flat;
	}, [ scannedData ] );

	// Merge custom + scanned cookies, custom takes precedence (deduplication by name)
	const customCookiesArray = useMemo(
		() => Object.values( customCookies || {} ),
		[ customCookies ]
	);
	const allCookiesForModal = useMemo( () => {
		const customCookieNames = new Set(
			customCookiesArray.map( ( c ) => c.name )
		);
		const uniqueScanned = allScannedCookies.filter(
			( c ) => ! customCookieNames.has( c.name )
		);
		return [ ...customCookiesArray, ...uniqueScanned ];
	}, [ customCookiesArray, allScannedCookies ] );

	// Check for expired cookies when component mounts
	useEffect( () => {
		if ( isLoaded && previewEnabled ) {
			const hasExpiredCookies = checkForExpiredCookies();
			if ( hasExpiredCookies ) {
				// Show banner for re-consent
				setShowBanner( true );
			}
		}

		// Add event listener to check for expired cookies when page becomes visible
		const handleVisibilityChange = () => {
			if ( ! document.hidden && isLoaded && previewEnabled ) {
				const hasExpiredCookies = checkForExpiredCookies();
				if ( hasExpiredCookies ) {
					setShowBanner( true );
				}
			}
		};

		document.addEventListener( 'visibilitychange', handleVisibilityChange );

		// Cleanup event listener
		return () => {
			document.removeEventListener(
				'visibilitychange',
				handleVisibilityChange
			);
		};
	}, [ isLoaded, previewEnabled, customCookies ] );

	// Function to check for expired cookies
	const checkForExpiredCookies = () => {
		if ( ! customCookies || customCookies.length === 0 ) {
			return false;
		}

		// Get user's consent data
		const consentData = window.surecookieManager
			? window.surecookieManager.getConsent()
			: null;
		if ( ! consentData || ! consentData.preferences ) {
			return false;
		}

		// Check if any custom cookies have expired
		for ( const cookie of customCookies ) {
			if ( cookie.expires ) {
				const expirationDate = new Date( cookie.expires );
				const now = new Date();

				// If cookie is expired
				if ( expirationDate < now ) {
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

	// Inject custom CSS
	useEffect( () => {
		// Remove existing custom CSS if any
		const existingStyle = document.getElementById(
			'surecookie-custom-css-preview'
		);
		if ( existingStyle ) {
			existingStyle.remove();
		}

		// Add new custom CSS if provided
		if ( customCSS && customCSS.trim() ) {
			const style = document.createElement( 'style' );
			style.id = 'surecookie-custom-css-preview';
			// Add comment and ensure it loads with highest priority
			style.textContent = `/* surecookie Custom CSS - Preview */\n${ customCSS }`;
			document.head.appendChild( style );
		}

		// Cleanup on unmount
		return () => {
			const styleToRemove = document.getElementById(
				'surecookie-custom-css-preview'
			);
			if ( styleToRemove ) {
				styleToRemove.remove();
			}
		};
	}, [ customCSS ] );

	// Don't render until settings are loaded OR if preview is explicitly disabled
	if ( ! isLoaded ) {
		return null;
	}

	if ( ! previewEnabled ) {
		return null;
	}

	const getPositionClasses = () => {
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

	const getButtonClasses = ( isTransparent, isBold, hasBorder ) => {
		const classes = [ 'surecookie-btn-base' ];
		if ( isTransparent ) {
			classes.push( 'surecookie-btn-transparent' );
		}
		if ( isBold ) {
			classes.push( 'surecookie-btn-font-semibold' );
		}
		if ( hasBorder ) {
			classes.push( 'surecookie-btn-with-border' );
		}
		return classes.join( ' ' );
	};

	const getButtonDynamicStyles = ( txtColor, borderColor ) => {
		const styles = {
			color: txtColor,
		};
		if ( borderColor ) {
			styles.borderColor = borderColor;
		}
		return styles;
	};

	// Handle modal close
	const handleModalClose = () => {
		setShowPreferencesModal( false );
		// If user has not given consent yet, show the banner again
		if (
			! window.surecookieManager ||
			! window.surecookieManager.hasConsent()
		) {
			setShowBanner( true );
		}
	};

	// Handle modal save
	const handleModalSave = () => {
		setShowPreferencesModal( false );
	};

	const handlePreferencesClick = ( e ) => {
		e.preventDefault();
		e.stopPropagation();
		setShowBanner( false );
		setShowPreferencesModal( true );
	};

	return (
		<div
			className="surecookie-preview-root-container"
			style={ {
				'--surecookie-banner-background-color': bannerBgColor,
				'--surecookie-banner-text-color': textColor,
				'--surecookie-banner-primary-color': acceptBtnColor,
				'--surecookie-banner-primary-hover-color': acceptBtnHoverColor,
			} }
		>
			{ /* Banner - only show when showBanner is true */ }
			{ showBanner && (
				<section
					id="surecookie-preview-banner-container"
					role="dialog"
					aria-modal="true"
					aria-labelledby={
						messageHeading
							? 'surecookie-preview-banner-heading'
							: undefined
					}
					aria-describedby="surecookie-preview-banner-description"
					style={ {
						backgroundColor: bannerBgColor,
						color: textColor,
						...( ( noticeType === 'box' ||
							noticeType === 'popup' ) && {
							width: `${ bannerWidth }px`,
						} ),
					} }
					className={ `surecookie-preview-banner surecookie-banner surecookie-container-mobile surecookie-banner-container ${
						noticeType === 'banner'
							? 'surecookie-banner-container-banner'
							: bannerLogo
								? 'surecookie-banner-container-box-with-logo'
								: 'surecookie-banner-container-box'
					} ${ getPositionClasses() } ${ getAnimationClasses() }` }
					data-preview="true"
					data-dark-mode={
						bannerBgColor === '#111827' ||
						bannerBgColor === '#1f2937'
							? 'true'
							: 'false'
					}
				>
					{ /* Preview indicator */ }
					<div
						className="surecookie-styles"
						style={ {
							position: 'absolute',
							right: '0',
							...( noticePosition === 'top'
								? { top: '100%' }
								: { bottom: '100%' } ),
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
						} }
					>
						<Notice
							color="info"
							className={ cn(
								noticePosition === 'top' && 'rounded-t-none',
								noticePosition !== 'top' && 'rounded-b-none'
							) }
							renderIcon={
								<Tooltip
									content={ __(
										'Buttons are for reference only in preview.',
										'surecookie'
									) }
									placement="left"
									className="z-999999"
								>
									<InfoIcon
										className="text-support-info shrink-0 cursor-pointer"
										size={ 20 }
									/>
								</Tooltip>
							}
							title={ __( 'This is a preview', 'surecookie' ) }
							action={
								onClose && (
									<button
										type="button"
										onClick={ onClose }
										className="shrink-0 p-0.5 rounded hover:bg-black/10 transition-colors"
										aria-label={ __(
											'Close preview',
											'surecookie'
										) }
									>
										<XIcon
											size={ 16 }
											className="text-text-secondary"
										/>
									</button>
								)
							}
						/>
					</div>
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
									alt="Banner Logo"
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
										id="surecookie-preview-banner-heading"
										className={ `surecookie-banner-heading ${
											bannerBgColor === '#111827' ||
											bannerBgColor === '#1f2937'
												? 'surecookie-banner-heading-white'
												: ''
										}` }
										style={ {
											color:
												bannerBgColor === '#111827' ||
												bannerBgColor === '#1f2937'
													? 'var(--surecookie-banner-text-color, #ffffff)'
													: textColor,
										} }
									>
										{ messageHeading }
									</h3>
								) }
								<p
									id="surecookie-preview-banner-description"
									className="surecookie-banner-description"
									style={ {
										color:
											'var(--surecookie-banner-text-color, ' +
											textColor +
											')',
									} }
								>
									{ messageDescription }
								</p>
								{ noticeType === 'banner' &&
									! removeBranding && (
									<div className="surecookie-branding-mobile surecookie-branding">
										<span>Powered by</span>
										<SureCookieLogo
											width="10"
											height="12"
											aria-hidden={ true }
											focusable="false"
										/>
										<span>SureCookie</span>
									</div>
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
									const savedOrder =
										getCurrentValue( 'button_order' ) ||
										'accept_all,accept,preferences,decline';
									const buttonOrderArray = filterButtonOrder(
										savedOrder,
										{ acceptAllEnabled }
									);

									// Ensure preferences button is always included
									if (
										! buttonOrderArray.includes(
											'preferences'
										)
									) {
										buttonOrderArray.push( 'preferences' );
									}

									const buttonOrder = buttonOrderArray;
									const buttons = {
										decline: (
											<button
												key="decline"
												type="button"
												className={ `surecookie-decline-btn surecookie-button-mobile ${ getButtonClasses(
													false,
													false
												) }` }
												aria-disabled="true"
												style={ getButtonDynamicStyles(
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
												className={ `surecookie-preferences-btn surecookie-button-mobile ${ getButtonClasses(
													true,
													true
												) }` }
												onClick={
													handlePreferencesClick
												}
												style={ getButtonDynamicStyles(
													'var(--surecookie-banner-text-color, #ffffff)'
												) }
											>
												{ preferencesBtnText }
											</button>
										),
										accept: (
											<button
												key="accept"
												type="button"
												className={ `surecookie-accept-btn surecookie-button-mobile ${ getButtonClasses(
													false,
													false
												) }` }
												aria-disabled="true"
												style={ getButtonDynamicStyles(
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
												className={ `surecookie-accept-all-btn surecookie-button-mobile ${ getButtonClasses(
													false,
													false
												) }` }
												aria-disabled="true"
												style={ getButtonDynamicStyles(
													'#ffffff'
												) }
											>
												{ acceptAllBtnText }
											</button>
										) : null,
									};
									// Filter out any undefined buttons
									const renderedButtons = buttonOrder
										.map(
											( buttonType ) =>
												buttons[ buttonType ]
										)
										.filter( Boolean );

									if (
										noticeType !== 'banner' &&
										! removeBranding
									) {
										return [
											...renderedButtons,
											<div
												key="branding"
												className="surecookie-branding-mobile surecookie-branding"
											>
												<span>Powered by</span>
												<SureCookieLogo
													width="10"
													height="12"
													aria-hidden={ true }
													focusable="false"
												/>
												<span>SureCookie</span>
											</div>,
										];
									}
									return renderedButtons;
								} )() }
							</div>
						</div>
					</div>
				</section>
			) }

			{ /* Preferences Modal */ }
			<PreferencesModal
				isOpen={ showPreferencesModal }
				onClose={ handleModalClose }
				onSave={ handleModalSave }
				isPreview
				settings={ {
					banner_bg_color: bannerBgColor,
					text_color: textColor,
					accept_btn_color: acceptBtnColor,
					accept_btn_text_color: '#ffffff',
					decline_btn_color: declineBtnColor,
					decline_btn_text_color: '#ffffff',
					preferences_btn_text_color:
						'var(--surecookie-banner-text-color, #ffffff)',
					decline_btn_border_color:
						'var(--surecookie-banner-primary-color, #6b7280)',
					cookie_categories: cookieCategories,
					custom_cookies: allCookiesForModal,
					remove_branding: removeBranding,
					cookie_policy_page_url: cookiePolicyPageData?.url || '',
					cookie_policy_page_title: cookiePolicyPageData?.title || '',
					preferences_modal_heading: preferencesModalHeading,
					preferences_modal_description: preferencesModalDescription,
				} }
			/>
		</div>
	);
};

export default PreviewBanner;
