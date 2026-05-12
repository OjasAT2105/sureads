import {
	useState,
	useLayoutEffect,
	useEffect,
	useRef,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { X, MoveUp, MoveDown } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';
import './DashboardOnboarding.scss';

const DashboardOnboarding = () => {
	const [ isVisible, setIsVisible ] = useState( false );
	const [ ready, setReady ] = useState( false );
	const [ toggleRect, setToggleRect ] = useState( null );
	const [ bannerRect, setBannerRect ] = useState( null );
	const [ dismissing, setDismissing ] = useState( false );
	const { updateSetting, getCurrentValue, saveSettings } = useSettings();
	const saveSettingsRef = useRef( saveSettings );
	saveSettingsRef.current = saveSettings;

	const isPreviewEnabled =
		String( getCurrentValue( 'preview_enabled' ) ) !== 'false';

	useEffect( () => {
		const hasSeenOnboarding = localStorage.getItem(
			'surecookie_dashboard_tour'
		);
		if ( ! hasSeenOnboarding ) {
			setIsVisible( true );
			window.surecookieIsTourActive = true;
			window.dispatchEvent(
				new CustomEvent( 'surecookie_tour_status', { detail: true } )
			);
			updateSetting( 'preview_enabled', true );
			updateSetting( 'notice_type', 'banner' );
			updateSetting( 'notice_position', 'bottom' );
		}

		return () => {
			window.surecookieIsTourActive = false;
			window.dispatchEvent(
				new CustomEvent( 'surecookie_tour_status', { detail: false } )
			);
		};
	}, [] );

	// Block scrolling everywhere
	useEffect( () => {
		if ( ready ) {
			const elementsToLock = [ document.body, document.documentElement ];
			const scrollContainers =
				document.querySelectorAll( '.overflow-y-auto' );

			elementsToLock.forEach(
				( el ) => ( el.style.overflow = 'hidden' )
			);
			scrollContainers.forEach(
				( el ) => ( el.style.overflow = 'hidden' )
			);

			return () => {
				elementsToLock.forEach( ( el ) => ( el.style.overflow = '' ) );
				scrollContainers.forEach(
					( el ) => ( el.style.overflow = '' )
				);
			};
		}
	}, [ ready ] );

	useLayoutEffect( () => {
		if ( ! isVisible ) {
			return;
		}

		const updatePosition = () => {
			const toggle = document.getElementById(
				'surecookie-preview-toggle'
			);
			const banner = document.getElementById(
				'surecookie-preview-banner-container'
			);
			const padding = 12;

			if ( toggle ) {
				const tR = toggle.getBoundingClientRect();
				if ( tR.width > 0 ) {
					setToggleRect( {
						x: tR.left - padding,
						y: tR.top - padding,
						w: tR.width + padding * 2,
						h: tR.height + padding * 2,
						centerX: tR.left + tR.width / 2,
					} );
				}
			}

			if ( banner && isPreviewEnabled ) {
				const bR = banner.getBoundingClientRect();
				if ( bR.width > 0 ) {
					setBannerRect( {
						x: bR.left,
						y: bR.top,
						w: bR.width,
						h: bR.height,
						centerX: bR.left + bR.width / 2,
					} );
				}
			} else {
				setBannerRect( null );
			}

			if ( toggle ) {
				setReady( true );
			}
		};

		updatePosition();
		const pollTimer = setInterval( updatePosition, 500 );
		window.addEventListener( 'resize', updatePosition );

		return () => {
			window.removeEventListener( 'resize', updatePosition );
			clearInterval( pollTimer );
		};
	}, [ isVisible, isPreviewEnabled ] );

	// Save and reload after React has processed the preview_enabled: false update.
	// Uses a ref so the effect only fires once when dismissing becomes true.
	useEffect( () => {
		if ( ! dismissing ) {
			return;
		}
		saveSettingsRef.current().then( () => {
			location.reload();
		} );
	}, [ dismissing ] );

	const handleDismiss = () => {
		setIsVisible( false );
		setReady( false );
		window.surecookieIsTourActive = false;
		window.dispatchEvent(
			new CustomEvent( 'surecookie_tour_status', { detail: false } )
		);
		localStorage.setItem( 'surecookie_dashboard_tour', 'true' );
		updateSetting( 'preview_enabled', false );
		setDismissing( true );
	};

	const handleTogglePreview = ( e ) => {
		e.stopPropagation();
		updateSetting( 'preview_enabled', ! isPreviewEnabled );
	};

	if ( ! isVisible || ! ready || ! toggleRect ) {
		return null;
	}

	const isBelowToggle =
		toggleRect.y + toggleRect.h + 160 < window.innerHeight;

	return (
		<div className="surecookie-onboarding-overlay">
			<svg className="dimmer-svg">
				<defs>
					<mask id="onboarding-mask">
						<rect width="100%" height="100%" fill="white" />
						<rect
							x={ toggleRect.x }
							y={ toggleRect.y }
							width={ toggleRect.w }
							height={ toggleRect.h }
							fill="black"
							rx="4"
						/>
						{ isPreviewEnabled && bannerRect && (
							<rect
								x={ bannerRect.x }
								y={ bannerRect.y }
								width={ bannerRect.w }
								height={ bannerRect.h }
								fill="black"
							/>
						) }
					</mask>
				</defs>
				<rect
					width="100%"
					height="100%"
					fill="rgba(17, 24, 39, 0.8)"
					mask="url(#onboarding-mask)"
				/>
			</svg>

			{ /* Clickable Toggle Area */ }
			<div
				className="surecookie-onboarding-toggle-proxy"
				onClick={ handleTogglePreview }
				style={ {
					position: 'fixed',
					left: toggleRect.x,
					top: toggleRect.y,
					width: toggleRect.w,
					height: toggleRect.h,
					cursor: 'pointer',
					zIndex: 10003,
				} }
				title={ __( 'Toggle Preview', 'surecookie' ) }
			/>

			{ /* Label for Toggle (Top) */ }
			<div
				className={ `surecookie-onboarding-label toggle-label ${
					isBelowToggle ? 'is-below' : 'is-above'
				}` }
				style={ {
					top: isBelowToggle
						? toggleRect.y + toggleRect.h + 10
						: toggleRect.y - 10,
					left: `${ Math.max(
						12,
						Math.min(
							( toggleRect.centerX / window.innerWidth ) * 100,
							88
						)
					) }%`,
				} }
			>
				<div className="flex flex-col w-full items-center">
					{ isBelowToggle ? (
						<MoveUp size={ 20 } className="toggle-arrow" />
					) : (
						<MoveDown size={ 20 } className="toggle-arrow" />
					) }
					<p className="w-full text-center">
						{ __(
							'Click this button to show or hide the cookie consent banner preview.',
							'surecookie'
						) }
					</p>
				</div>
			</div>

			{ /* Center Start Section */ }
			{ ( () => {
				const availableHeight =
					isPreviewEnabled && bannerRect
						? bannerRect.y - ( toggleRect.y + toggleRect.h )
						: window.innerHeight;
				const isTight = availableHeight < 350;
				const isVeryTight =
					availableHeight < 200 || window.innerHeight < 450;
				return (
					<div
						className={ `surecookie-onboarding-center ${
							isTight ? 'is-tight' : ''
						} ${ isVeryTight ? 'is-very-tight' : '' }` }
						onClick={ ( e ) => {
							e.stopPropagation();
							handleDismiss();
						} }
					>
						<X
							size={ 24 }
							strokeWidth={ 1.2 }
							className="close-icon"
						/>
						<div className="start-text">
							{ __( 'Click here to start', 'surecookie' ) }
							<br />
							{ __( 'design your banner', 'surecookie' ) }
						</div>
					</div>
				);
			} )() }

			{ /* Label for Banner (Bottom) */ }
			{ isPreviewEnabled &&
				bannerRect &&
				( () => {
					const isAboveBanner = bannerRect.y > 180;
					return (
						<div
							className={ `surecookie-onboarding-label banner-label is-left ${
								isAboveBanner ? 'is-above' : 'is-below'
							}` }
							style={ {
								left: '10%',
								top: isAboveBanner
									? bannerRect.y - 10
									: bannerRect.y + bannerRect.h + 10,
							} }
						>
							<div className="flex flex-col w-full items-center text-center">
								{ isAboveBanner ? (
									<p>
										{ __(
											"Here's a preview of the cookie consent banner.",
											'surecookie'
										) }
										<br />
										{ __(
											'You can adjust the content and design settings.',
											'surecookie'
										) }
									</p>
								) : null }
								{ isAboveBanner ? (
									<MoveDown
										size={ 20 }
										className="banner-arrow"
									/>
								) : (
									<MoveUp
										size={ 20 }
										className="banner-arrow"
									/>
								) }
								{ ! isAboveBanner ? (
									<p>
										{ __(
											"Here's a preview of the cookie consent banner.",
											'surecookie'
										) }
										<br />
										{ __(
											'You can adjust the content and design settings.',
											'surecookie'
										) }
									</p>
								) : null }
							</div>
						</div>
					);
				} )() }
		</div>
	);
};

export default DashboardOnboarding;
