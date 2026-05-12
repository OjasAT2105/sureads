import {
	Fragment,
	useMemo,
	useEffect,
	useLayoutEffect,
} from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './query';
import { SettingsProvider, useSettings } from '@/contexts/SettingsContext';
import {
	HashRouter,
	Routes,
	Route,
	useNavigate,
	useLocation,
	Navigate,
} from 'react-router-dom';
import { Toaster } from '@bsf/force-ui';

import SidebarNavigation from './components/SidebarNavigation';
import AdminToolbar from './components/AdminToolbar';
import Dashboard from '@/components/Dashboard';
import CookieSettings from '@/components/CookieSettings';
import BlockingSettings from '@/components/BlockingSettings';
import BannerContent from '@/components/BannerContent';
import BannerLayout from '@/components/BannerLayout';
import CustomCSS from '@/components/CustomCSS';
import ReConsent from '@/components/ReConsent';
import CreateCustomCookies from '@/components/CreateCustomCookies';
import CookiePolicy from '@/components/CookiePolicy';
import ScanCookies from '@/components/ScanCookies';

import ConsentLogs from '@/components/ConsentLogs';
import GoogleConsentMode from '@/components/GoogleConsentMode';
import PreviewBanner from '@/components/PreviewBanner';
import GeoRules from './components/GeoRules';
import { getNavLinks } from './components/AdminToolbar/constants';
import { cn, SaveAccessToken } from '@/shared';

const isProActive = Boolean( window?.surecookieAdminData?.is_pro_active );

const CONTENT_WIDTHS_CLASS_NAMES = {
	WIDE: 'max-w-[1200px]',
	DEFAULT: 'max-w-[768px]',
};

// Main content component that uses router hooks
const AppContent = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const { getCurrentValue, updateSetting } = useSettings();
	const navLinks = useMemo( () => getNavLinks(), [] );
	const settingsRoutes = useMemo( () => {
		const routes = applyFilters( 'surecookie.admin.settingsRoutes', [] );
		return Array.isArray( routes ) ? routes : [];
	}, [] );
	const previewVisible =
		String( getCurrentValue( 'preview_enabled' ) ) !== 'false';
	const setPreviewVisible = ( value ) =>
		updateSetting( 'preview_enabled', value );

	// Determinate activate nav section and page config.
	const { activePageConfig, activeNavSection } = useMemo( () => {
		const matchesPath = ( routePath = '' ) =>
			location.pathname === routePath ||
			location.pathname.startsWith( `${ routePath }/` ) ||
			location.pathname.startsWith( `${ routePath }?` );

		const findLinkConfig = ( links = [] ) => {
			for ( const link of links ) {
				if ( link?.path && matchesPath( link.path ) ) {
					return link;
				}

				if ( Array.isArray( link?.submenu ) ) {
					const subLink = findLinkConfig( link.submenu );
					if ( subLink ) {
						return { ...link, ...subLink };
					}
				}
			}

			return null;
		};
		const activeSection = navLinks.find( ( nav ) =>
			findLinkConfig( nav.links )
		);
		const pageConfig =
			findLinkConfig( activeSection?.links ) ||
			activeSection?.links?.[ 0 ] ||
			{};

		return {
			activeNavSection: activeSection || navLinks?.[ 0 ] || null,
			activePageConfig: pageConfig,
		};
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

	const renderContent = () => {
		return (
			<Routes>
				<Route
					path="/"
					index
					element={ <Navigate to="/dashboard" replace /> }
				/>
				<Route path="/dashboard" element={ <Dashboard /> } />
				<Route path="/settings">
					<Route
						index
						element={ <Navigate to="/settings/general" replace /> }
					/>
					<Route path="general" element={ <CookieSettings /> } />
					{ ! isProActive && (
						<Route path="geo-rules" element={ <GeoRules /> } />
					) }
					<Route path="advanced">
						<Route
							index
							element={
								<Navigate
									to="/settings/advanced/resource-blocking"
									replace
								/>
							}
						/>
						<Route
							path="resource-blocking"
							element={ <BlockingSettings /> }
						/>
						<Route
							path="google-consent-mode"
							element={ <GoogleConsentMode /> }
						/>
					</Route>
					{ settingsRoutes.map( ( route ) => (
						<Route
							key={ route.path }
							path={ route.path }
							element={ route.element }
						/>
					) ) }
				</Route>
				<Route path="/banner">
					<Route
						index
						element={ <Navigate to="/banner/content" replace /> }
					/>
					<Route path="content" element={ <BannerContent /> } />
					<Route path="layout" element={ <BannerLayout /> } />
					<Route path="re-consent" element={ <ReConsent /> } />
					<Route path="custom-css" element={ <CustomCSS /> } />
				</Route>
				<Route path="/cookie-manager">
					<Route
						index
						element={
							<Navigate to="/cookie-manager/create" replace />
						}
					/>
					<Route path="create" element={ <CreateCustomCookies /> } />
					<Route path="scan" element={ <ScanCookies /> } />
					<Route path="cookie-policy" element={ <CookiePolicy /> } />
				</Route>
				<Route path="/analytics">
					<Route
						index
						element={ <Navigate to="/analytics/logs" replace /> }
					/>
					<Route path="logs" element={ <ConsentLogs /> } />
				</Route>
				<Route
					path="*"
					element={ <Navigate to="/dashboard" replace /> }
				/>
			</Routes>
		);
	};

	return (
		<Fragment>
			<div className="surecookie-styles grid max-[782px]:grid-rows-[64px_calc(100dvh_-_110px)] grid-rows-[64px_calc(100dvh_-_96px)] min-h-screen bg-background-secondary">
				{ /* Header */ }
				<AdminToolbar
					previewVisible={ previewVisible }
					setPreviewVisible={ setPreviewVisible }
				/>

				{ /* Main Content */ }
				{ activePageConfig?.withoutSidebar ? (
					<div className="w-full min-h-[calc(100vh-64px)] bg-background-secondary p-5">
						<main className="w-full">{ renderContent() }</main>
					</div>
				) : (
					<div className="w-full h-[calc(100vh-64px)] grid grid-cols-[290px_1fr]">
						<SidebarNavigation
							navLinks={
								activeNavSection ? [ activeNavSection ] : []
							}
							handlePathChange={ navigateTo }
							activePath={ location.pathname }
						/>
						<div className="bg-background-secondary">
							<div className="p-8">
								{ /* Increased max-width for cookie-manager and analytics sections */ }
								<main
									className={ cn(
										'mx-auto',
										activePageConfig?.fullWidth
											? CONTENT_WIDTHS_CLASS_NAMES.WIDE
											: CONTENT_WIDTHS_CLASS_NAMES.DEFAULT
									) }
								>
									{ renderContent() }
								</main>
							</div>
						</div>
					</div>
				) }
				<Toaster className="z-999999" />
			</div>
			{ /* Show PreviewBanner on all tabs, not just specific ones */ }
			<div id="surecookie-public-root">
				<PreviewBanner
					isVisible={ previewVisible }
					onClose={ () => setPreviewVisible( false ) }
				/>
			</div>
		</Fragment>
	);
};

// Component to scroll to top on route change
const ScrollToTop = () => {
	const location = useLocation();

	useEffect( () => {
		// Scroll to top on route change
		window.scrollTo( 0, 0 );

		// Also scroll the main content area if it exists
		const contentArea = document.querySelector( '.overflow-y-auto' );
		if ( contentArea ) {
			contentArea.scrollTop = 0;
		}
	}, [ location.pathname ] );

	return null;
};

/**
 * Syncs WordPress admin sidebar submenu "current" highlight with the React SPA route.
 *
 * WordPress decides which submenu item is highlighted at page-render time based on
 * the request URL. Because we run a HashRouter inside a single `page=surecookie`
 * admin page, navigation never reloads the page, so WP's static highlight stays
 * stuck on the first (Dashboard) submenu item forever.
 *
 * This effect re-applies the `.current` class to the submenu <li> whose href hash
 * belongs to the same React navigation section as the active route, and clears any
 * previously highlighted item. Mapping is derived from the React nav tree
 * (see constants.js `getNavLinks()`) so multiple URL prefixes that live under the
 * same `sectionId` (e.g. `/banner/*` and `/settings/*` both belong to the
 * "settings" section) correctly highlight the single WP "Settings" submenu.
 * Pattern borrowed from SureRank (src/apps/admin-components/layout/sidebar-layout.js).
 */
const SyncWpAdminMenu = () => {
	const location = useLocation();

	// URL-first-segment -> React sectionId, sourced from the nav tree so this
	// effect stays in sync with constants.js without duplicating the mapping.
	const segmentToSection = useMemo( () => {
		const map = new Map();
		getNavLinks().forEach( ( section ) => {
			section?.links?.forEach( ( link ) => {
				const linkSeg = link?.path?.split( '/' )[ 1 ];
				if ( linkSeg ) {
					map.set( linkSeg, section.sectionId );
				}
				if ( Array.isArray( link?.submenu ) ) {
					link.submenu.forEach( ( sub ) => {
						const subSeg = sub?.path?.split( '/' )[ 1 ];
						if ( subSeg ) {
							map.set( subSeg, section.sectionId );
						}
					} );
				}
			} );
		} );
		return map;
	}, [] );

	useLayoutEffect( () => {
		const sidebarMenu = document.getElementById(
			'toplevel_page_surecookie'
		);
		if ( ! sidebarMenu ) {
			return;
		}

		// Scope strictly to submenu anchors. The top-level anchor's parent is the
		// outer <li id="toplevel_page_surecookie">, whose `.current` class is
		// owned by WordPress server-side rendering AND drives the white sidebar
		// icon via CSS (see menu.php::get_admin_menu_icon_css). If we touched it,
		// navigating to any non-Dashboard submenu would grey out the top icon.
		const menuItems = sidebarMenu.querySelectorAll( '.wp-submenu a' );

		// First path segment of the active route: /settings/general -> 'settings',
		// /dashboard -> 'dashboard'. Fall back to 'dashboard' while HashRouter is
		// still resolving the initial `/` before <Navigate to="/dashboard"> fires.
		const currentSegment =
			location.pathname.split( '/' )[ 1 ] || 'dashboard';
		const currentSection =
			segmentToSection.get( currentSegment ) || 'dashboard';

		// Clear any existing .current on submenu items (WP applies it to the
		// first submenu at page load, which is typically Dashboard).
		const currentActiveItem = sidebarMenu.querySelector(
			'.wp-submenu .current'
		);
		if ( currentActiveItem ) {
			currentActiveItem.classList.remove( 'current' );
		}

		Array.from( menuItems ).forEach( ( item ) => {
			// Submenu hrefs look like:
			//   admin.php?page=surecookie                -> no hash, itemSeg = undefined (Dashboard)
			//   admin.php?page=surecookie#/banner        -> hash '/banner',  itemSeg = 'banner'
			//   admin.php?page=surecookie#/analytics     -> hash '/analytics', itemSeg = 'analytics'
			const itemSeg = item.href.split( '#' )[ 1 ]?.split( '/' )[ 1 ];
			const itemSection = itemSeg
				? segmentToSection.get( itemSeg )
				: 'dashboard';

			if ( itemSection && itemSection === currentSection ) {
				item.parentElement.classList.add( 'current' );
			}
		} );

		return () => {
			// Only clean up submenu <li>s; never touch the outer top-level <li>.
			Array.from( menuItems ).forEach( ( item ) => {
				item.parentElement.classList.remove( 'current' );
			} );
		};
	}, [ location.pathname, segmentToSection ] );

	return null;
};

// Wrapper component with Router
const AdminApp = () => {
	return (
		<>
			<QueryClientProvider client={ queryClient }>
				<SettingsProvider>
					<HashRouter>
						<ScrollToTop />
						<SyncWpAdminMenu />
						<SaveAccessToken />
						<AppContent />
					</HashRouter>
				</SettingsProvider>
			</QueryClientProvider>
		</>
	);
};

export default AdminApp;
