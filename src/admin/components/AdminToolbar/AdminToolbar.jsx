import { __ } from '@wordpress/i18n';
import { useState, useEffect, useMemo } from '@wordpress/element';
import { useNavigate, useLocation } from 'react-router-dom';
import SureCookieLogo from '@/shared/icons/SureCookieLogo';
import { getNavLinks } from './constants';
import { Topbar, Badge, Button, HamburgerMenu, Switch } from '@bsf/force-ui';
import ConflictingPlugins from '@/admin/components/ConflictingPlugins';
import { useConflictingPlugins } from '@/admin/query';
import { ArrowUpRight, BookOpenText, CheckCircle } from 'lucide-react';
import { cn, getSureCookieLink } from '@/shared';
import { Tooltip, Notice } from '@/components';
import useWhatsNewRSS from '@/utils/useWhatsNewRSS';

const PreviewButton = ( { previewEnabled, togglePreview } ) => {
	const [ isTourActive, setIsTourActive ] = useState(
		window?.surecookieIsTourActive || false
	);

	useEffect( () => {
		const handleTourStatus = ( e ) => {
			setIsTourActive( e.detail );
		};
		window.addEventListener( 'surecookie_tour_status', handleTourStatus );
		return () => {
			window.removeEventListener(
				'surecookie_tour_status',
				handleTourStatus
			);
		};
	}, [] );

	return (
		<Topbar.Item>
			<div
				id="surecookie-preview-toggle"
				className={ cn(
					'surecookie-preview-toggle-container flex items-center gap-2 px-2 py-1',
					isTourActive && 'pointer-events-none'
				) }
			>
				<Switch
					onChange={ togglePreview }
					size="sm"
					value={ previewEnabled }
				/>
				<span className="text-sm font-medium text-slate-600">
					{ __( 'Preview:', 'surecookie' ) }{ ' ' }
					<span className="font-bold">
						{ previewEnabled ? (
							<span style={ { color: '#0FA961' } }>
								{ __( 'ON', 'surecookie' ) }
							</span>
						) : (
							__( 'OFF', 'surecookie' )
						) }
					</span>
				</span>
			</div>
		</Topbar.Item>
	);
};

const UPGRADE_COOKIE_NAME = 'surecookie_upgrade_notice_seen';

const UpgradeNotice = ( { hasConflicts } ) => {
	const [ isVisible, setIsVisible ] = useState( true );
	const [ showNotice, setShowNotice ] = useState( false );

	useEffect( () => {
		if ( window?.surecookieAdminData?.is_pro_active ) {
			return;
		}
		const shouldShowByRules = Boolean(
			window?.surecookieAdminData?.show_upgrade_notice
		);
		if ( ! shouldShowByRules ) {
			return;
		}
		const hasSeenNotice = document.cookie.includes( UPGRADE_COOKIE_NAME );
		if ( ! hasSeenNotice ) {
			setShowNotice( true );
		}
	}, [] );

	if ( ! showNotice || ! isVisible || hasConflicts ) {
		return null;
	}

	const handleClose = () => {
		setIsVisible( false );
		const date = new Date();
		date.setTime( date.getTime() + 7 * 24 * 60 * 60 * 1000 );
		document.cookie = `${ UPGRADE_COOKIE_NAME }=true;expires=${ date.toUTCString() };path=/`;
	};

	return (
		<Notice
			type="info"
			title={ __(
				'Upgrade to Pro to unlock advanced features like Geo Rules, Advanced Scanning, and more.',
				'surecookie'
			) }
			buttonText={
				<>
					{ __( 'Upgrade to Pro', 'surecookie' ) }
					<ArrowUpRight size={ 12 } className="inline ml-0.5" />
				</>
			}
			onButtonClick={ () =>
				window.open(
					getSureCookieLink(
						'pricing_admin_toolbar_upgrade',
						'pricing/'
					),
					'_blank',
					'noopener,noreferrer'
				)
			}
			onClose={ handleClose }
		/>
	);
};

const AdminToolbar = ( { previewVisible, setPreviewVisible } ) => {
	const navigate = useNavigate();
	const location = useLocation();
	const [ showScanComplete, setShowScanComplete ] = useState( false );
	const navLinks = useMemo( () => getNavLinks(), [] );
	const { data: conflictingPlugins = [], isLoading: isLoadingConflicts } =
		useConflictingPlugins();

	useWhatsNewRSS( {
		uniqueKey: 'surecookie',
		rssFeedURL: getSureCookieLink( 'whats_new_rss', 'whats-new/feed/' ),
		selector: '#surecookie_whats_new',
		flyout: {
			title: __( "What's New?", 'surecookie' ),
		},
		triggerButton: {
			icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-4 m-1 text-text-primary font-semibold"><path d="m3 11 18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
		},
	} );

	// Check for scan completion on component mount
	useEffect( () => {
		// Check if there's a scan completion notification
		const checkScanCompletion = () => {
			// This would be called after a scan completes
			// For now, we'll just set it to false, but in a real implementation
			// this would check for a notification from the scan process
			const scanCompleted = sessionStorage.getItem( 'scanCompleted' );
			if ( scanCompleted ) {
				setShowScanComplete( true );
				// Remove the flag after 10 seconds
				setTimeout( () => {
					setShowScanComplete( false );
					sessionStorage.removeItem( 'scanCompleted' );
				}, 10000 );
			}
		};

		checkScanCompletion();

		// Listen for scan completion events
		const handleScanComplete = () => {
			setShowScanComplete( true );
			// Remove the sticker after 10 seconds
			setTimeout( () => {
				setShowScanComplete( false );
				sessionStorage.removeItem( 'scanCompleted' );
			}, 10000 );
		};

		window.addEventListener( 'scanCompleted', handleScanComplete );

		// Cleanup event listener
		return () => {
			window.removeEventListener( 'scanCompleted', handleScanComplete );
		};
	}, [] );

	// Determine active section from current path
	const activeSection = useMemo( () => {
		const path = location.pathname;
		const findMatchingSection = ( links = [] ) => {
			return links.some( ( link ) => {
				if ( ! link?.path ) {
					return false;
				}

				if (
					path === link.path ||
					path.startsWith( `${ link.path }/` ) ||
					path.startsWith( `${ link.path }?` )
				) {
					return true;
				}

				if ( ! Array.isArray( link.submenu ) ) {
					return false;
				}

				return link.submenu.some( ( subLink ) => {
					if ( ! subLink?.path ) {
						return false;
					}

					return (
						path === subLink.path ||
						path.startsWith( `${ subLink.path }/` ) ||
						path.startsWith( `${ subLink.path }?` )
					);
				} );
			} );
		};

		const matchedSection = navLinks.find( ( section ) =>
			findMatchingSection( section.links )
		);

		return (
			matchedSection?.sectionId ||
			navLinks?.[ 0 ]?.sectionId ||
			'dashboard'
		);
	}, [ location.pathname, navLinks ] );

	// Navigation functions
	const navigateTo = ( path, options = {} ) => {
		const { query, hash } = options;
		let url = path;
		if ( query ) {
			const params = new URLSearchParams( query );
			url += '?' + params.toString();
		}
		if ( hash ) {
			url += '#' + hash;
		}
		navigate( url );
	};

	const navigateToSection = ( sectionId ) => {
		const section = navLinks.find( ( nav ) => nav.sectionId === sectionId );
		if ( section && section.links.length > 0 ) {
			navigate( section.links[ 0 ].path );
		}
	};

	// Top navbar links
	const topNavbarLinks = navLinks.map( ( nav ) => ( {
		label: nav.section,
		path: nav.links[ 0 ].path,
		active: nav.sectionId === activeSection,
		sectionId: nav.sectionId,
	} ) );

	return (
		<>
			{ /* Header */ }
			<ConflictingPlugins />
			<UpgradeNotice
				hasConflicts={
					isLoadingConflicts || conflictingPlugins.length > 0
				}
			/>
			<Topbar
				className="w-auto min-h-[unset] h-16 border-b border-border-subtle p-0 relative bg-white"
				gap={ 0 }
			>
				<Topbar.Left className="p-5">
					<Topbar.Item className="flex md:hidden">
						<HamburgerMenu className="lg:hidden">
							<HamburgerMenu.Toggle className="size-6" />
							<HamburgerMenu.Options>
								{ topNavbarLinks.map( ( option ) => (
									<HamburgerMenu.Option
										key={ option.label }
										onClick={ () =>
											navigateToSection(
												option.sectionId
											)
										}
										active={ option.active }
									>
										{ option.label }
									</HamburgerMenu.Option>
								) ) }
							</HamburgerMenu.Options>
						</HamburgerMenu>
					</Topbar.Item>
					<Topbar.Item>
						<div
							onClick={ () => navigateTo( '/dashboard' ) }
							className="flex items-center gap-3 cursor-pointer"
						>
							<SureCookieLogo width={ 24 } height={ 24 } />
						</div>
					</Topbar.Item>
				</Topbar.Left>

				<Topbar.Middle align="left" className="h-full">
					<Topbar.Item className="h-full gap-4 hidden md:flex">
						{ topNavbarLinks.map(
							( { path, label, active, sectionId } ) => (
								<button
									key={ path }
									onClick={ () =>
										navigateToSection( sectionId )
									}
									className={
										'relative content-center no-underline h-full py-0 px-3 m-0 bg-transparent outline-none shadow-none border-0 focus:outline-none text-sm font-medium cursor-pointer'
									}
									style={ {
										color: active ? '#111827' : '#374151',
									} }
								>
									{ label }
									{ active && (
										<span className="absolute bottom-0 left-0 w-full h-px bg-brand-800" />
									) }
								</button>
							)
						) }
					</Topbar.Item>
				</Topbar.Middle>

				<Topbar.Right className="p-5">
					{ /* Show preview button on all tabs */ }
					<PreviewButton
						previewEnabled={ previewVisible }
						togglePreview={ () =>
							setPreviewVisible( ! previewVisible )
						}
					/>

					{ /* Scan completion sticker */ }
					{ showScanComplete && (
						<Topbar.Item>
							<div className="relative">
								<div className="absolute -top-1 -right-1 flex h-3 w-3">
									<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
									<span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
								</div>
								<Button
									variant="ghost"
									size="xs"
									icon={
										<CheckCircle className="text-green-500" />
									}
									onClick={ () => {
										// Navigate to scan cookies page
										navigateTo( '/cookie-manager/scan' );
										setShowScanComplete( false );
										sessionStorage.removeItem(
											'scanCompleted'
										);
									} }
									className="relative bg-green-50 hover:bg-green-100 border border-green-200"
								>
									<span className="hidden sm:inline text-green-700 text-xs font-medium">
										Scan Complete!
									</span>
								</Button>
							</div>
						</Topbar.Item>
					) }

					<Topbar.Item>
						<Tooltip content={ __( 'Free version', 'surecookie' ) }>
							<Badge
								label={
									'V ' +
									window?.surecookieAdminData?.core_version
								}
								size="xs"
								variant="neutral"
							/>
						</Tooltip>
					</Topbar.Item>
					{ window?.surecookieAdminData?.is_pro_active && (
						<>
							<hr className="w-px h-4 border-l border-r-0 border-y-0 border-solid border-border-subtle"></hr>
							<Topbar.Item>
								<Tooltip
									content={ __(
										'Pro version',
										'surecookie'
									) }
								>
									<Badge
										label={
											'V ' +
											window?.surecookieAdminData
												?.premium_version
										}
										size="xs"
										variant="inverse"
									/>
								</Tooltip>
							</Topbar.Item>
						</>
					) }

					<Topbar.Item>
						<Button
							size="sm"
							tag="a"
							variant="link"
							className="text-text-primary focus:[box-shadow:none]"
							href={
								window?.surecookieAdminData?.helpLink ?? '#'
							}
							target="_blank"
							rel="noreferrer noopener"
							aria-label={ __( 'Knowledge Base', 'surecookie' ) }
							icon={
								<BookOpenText
									className="size-4 m-1"
									strokeWidth="1.5"
								/>
							}
						/>
					</Topbar.Item>

					<Topbar.Item>
						<div
							id="surecookie_whats_new"
							className="[&>a]:p-0.5 [&>a]:pl-0"
						></div>
					</Topbar.Item>
				</Topbar.Right>
			</Topbar>
		</>
	);
};

export default AdminToolbar;
