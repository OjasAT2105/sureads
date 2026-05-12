import {
	useState,
	useEffect,
	useCallback,
	createInterpolateElement,
} from '@wordpress/element';
import { PageContentWrapper } from '@/admin/components';
import { CronDisabledNotice } from '@/components';
import {
	SelectWithCustomSearch,
	AuthScreen,
	UpgradeCpt,
} from '@/shared/components';
import { __, sprintf } from '@wordpress/i18n';
import { Button, Loader, toast, Text } from '@bsf/force-ui';
import { ChevronRight, RefreshCw } from 'lucide-react';
import ScanningLogsDrawer from './ScanningLogsDrawer';
import { useSettings } from '@/contexts/SettingsContext';
import {
	searchPagesAPI,
	abortSearchPages,
	getScanningLogsAPI,
} from '@/admin/services/api';
import { Notice, cn, getSureCookieLink, useAdminAuth } from '@/shared';
import {
	usePagesScanningMutation,
	useScanStatus,
	useCancelScan,
	useScanQuota,
	AUTH_ERROR_CODES,
} from '@/admin/query/hooks';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/admin/query/queryKeys';

const LEARN_MORE_URL = getSureCookieLink( 'scan_cookies_learn_more', 'docs/' );

/**
 * Format the quota.resets_at ISO timestamp into a "4h 22m" string.
 * Returns '' for missing/invalid/past timestamps so callers can suppress
 * the entire "Resets in 24 hours" segment when there's nothing meaningful to show.
 *
 * @param {string} resetsAt ISO 8601 timestamp.
 * @return {string}         Human-readable countdown, or '24 hours' when not renderable.
 */
const formatResetsIn = ( resetsAt ) => {
	if ( ! resetsAt ) {
		return '24 hours';
	}
	const target = new Date( resetsAt ).getTime();
	if ( Number.isNaN( target ) ) {
		return '24 hours';
	}
	const diffSec = Math.max( 0, Math.floor( ( target - Date.now() ) / 1000 ) );
	if ( diffSec === 0 ) {
		return '24 hours';
	}
	const hours = Math.floor( diffSec / 3600 );
	const mins = Math.floor( ( diffSec % 3600 ) / 60 );
	return hours > 0 ? `${ hours }h ${ mins }m` : `${ mins }m`;
};

const ScanCookies = () => {
	const { isAuthenticated, handleConnect } = useAdminAuth();
	const {
		getCurrentValue,
		updateSetting,
		isLoading: isSettingsLoading,
	} = useSettings();

	const [ selectedPages, setSelectedPages ] = useState(
		getCurrentValue( 'scan_pages' ) || []
	);
	const [ isLogsDrawerOpen, setIsLogsDrawerOpen ] = useState( false );
	const [ scanError, setScanError ] = useState( null );
	const queryClient = useQueryClient();
	const globalVar =
		window?.surecookieAdminData || window?.surecookieOnboardingData;
	// Live quota from the SaaS (PR 4 — Phase C). Single source of truth for
	// pages-per-scan + scan-runs-remaining. globalVar.maxScanPages is kept as
	// a paint-flicker guard for the very first render before the hook resolves.
	const { quota, plan, isRefreshing, refresh } = useScanQuota();
	// `globalVar.maxScanPages` is a paint-flicker guard for the first render before the hook resolves.
	const maxScanPages = Number(
		quota?.pages_per_scan_limit ?? globalVar?.maxScanPages ?? 5
	);
	const isProActive =
		!! globalVar?.is_pro_active ||
		plan === 'pro' ||
		plan === 'agency' ||
		plan === 'starter';
	const scanBoosterUrl = getSureCookieLink(
		'scan_booster',
		'pricing/scan-booster/'
	);
	const upgradeUrl = getSureCookieLink(
		'pricing_scan_cookies_banner',
		'pricing/'
	);

	const handleRefreshQuota = async () => {
		try {
			const result = await refresh();
			if ( result?.fresh && result.quota ) {
				toast.success( __( 'Limits refreshed.', 'surecookie' ) );
				return;
			}

			const errorCode = result?.error_code;
			if ( ! errorCode ) {
				toast.error( __( 'Failed to refresh limits.', 'surecookie' ) );
				return;
			}

			// Genuine auth lapse — the user's session or license changed since the
			// page loaded. The empty-state guard ( ! isAuthenticated ) will pick
			// them up after a reload, so we point them at that path.
			if ( AUTH_ERROR_CODES.includes( errorCode ) ) {
				toast.warning(
					__(
						'Your session expired. Please reload to reconnect.',
						'surecookie'
					)
				);
				return;
			}

			// Transient backend hiccup (5xx, throttle, JSON parse, etc).
			// Cache stays intact; banner keeps showing the prior reading.
			toast.error(
				__(
					"We couldn't fetch your limits right now. Please try again in a moment.",
					'surecookie'
				)
			);
		} catch ( error ) {
			toast.error( __( 'Failed to refresh limits.', 'surecookie' ) );
		}
	};

	useEffect( () => {
		const savedPages = getCurrentValue( 'scan_pages' ) || [];
		// Normalize values to numbers for consistent comparison
		const normalizedPages = Array.isArray( savedPages )
			? savedPages.map( ( page ) => ( {
				...page,
				value: Number( page.value ),
			  } ) )
			: [];
		setSelectedPages( normalizedPages );
	}, [ isSettingsLoading ] );

	// Get scan status with automatic polling
	const { data: scanStatus } = useScanStatus();
	const isScanInProgress = scanStatus?.in_progress || false;
	const isScanStuck = scanStatus?.isStuck || false;
	const cancelScan = useCancelScan();

	// Auto-open logs drawer when scan starts
	useEffect( () => {
		if ( isScanInProgress ) {
			setIsLogsDrawerOpen( true );
		}
	}, [ isScanInProgress ] );

	// Show view logs button when there are logs available (from previous scans)
	const [ hasLogs, setHasLogs ] = useState( false );
	const [ isLogsLoading, setIsLogsLoading ] = useState( true );

	useEffect( () => {
		const checkForLogs = async () => {
			try {
				const response = await getScanningLogsAPI();
				const logs = response.data || [];
				setHasLogs( logs.length > 0 );
			} catch ( error ) {
				setHasLogs( false );
			} finally {
				setIsLogsLoading( false );
			}
		};

		checkForLogs();
	}, [] );

	// Callback when ScanningLogsDrawer component finishes showing final logs
	const handleScanComplete = () => {
		setIsLogsDrawerOpen( false );
	};

	// Abort any in-flight search request when the component unmounts.
	useEffect( () => {
		return () => {
			abortSearchPages();
		};
	}, [] );

	// Stable deps: searchPagesAPI is module-level, __ is a stable i18n function.
	// searchPagesAPI hits WP core /wp/v2/pages — shape is { id, title: { rendered }, link }.
	const searchPages = useCallback( async ( keyword ) => {
		try {
			const pages = await searchPagesAPI( keyword );
			return pages.map( ( page ) => ( {
				label: page.title?.rendered || __( '(no title)', 'surecookie' ),
				value: Number( page.id ),
			} ) );
		} catch ( error ) {
			return [];
		}
	}, [] );

	const handlePageSelect = ( pages ) => {
		if ( ! Array.isArray( pages ) ) {
			setSelectedPages( pages );
			return;
		}

		// Ensure unique pages by normalizing value to number
		const uniquePages = pages.filter(
			( page, index, self ) =>
				index ===
				self.findIndex(
					( p ) => Number( p.value ) === Number( page.value )
				)
		);

		setSelectedPages( uniquePages );
	};

	// Use TanStack Query mutation for saving settings (Requirement 3.6)
	const scanPagesMutation = usePagesScanningMutation();

	const isScanning = scanPagesMutation.isPending;

	const performScan = async () => {
		if ( isScanning || ! selectedPages.length ) {
			return;
		}

		updateSetting( 'scan_pages', selectedPages );
		setIsLogsDrawerOpen( true );

		toast.info( __( 'Scan Started!', 'surecookie' ), {
			description: __(
				'Scanning your pages for cookies. This may take a few minutes.',
				'surecookie'
			),
		} );

		try {
			await scanPagesMutation.mutateAsync( selectedPages );
			// Invalidate scan status to start polling immediately
			queryClient.invalidateQueries( {
				queryKey: queryKeys.siteScanner.status(),
			} );
			// Clear any previous errors on success
			setScanError( null );
		} catch ( error ) {
			// Check if error has a code (require_pro or limit_exceeded)
			if (
				error?.code === 'require_pro' ||
				error?.code === 'limit_exceeded'
			) {
				setScanError( error );
			} else {
				toast.error(
					error.message ||
						__( 'Network error occurred', 'surecookie' )
				);
			}
		}
	};

	const handleStartScan = () => {
		performScan();
	};

	if ( ! isAuthenticated ) {
		return (
			<PageContentWrapper
				pageTitle={ __( 'Cookie Scanner', 'surecookie' ) }
				pageDescription={ __(
					'Scan your website to detect all cookies being used.',
					'surecookie'
				) }
			>
				<AuthScreen
					onClickGetStarted={ handleConnect }
					onClickLearnMore={ () =>
						window.open( LEARN_MORE_URL, '_blank', 'noopener' )
					}
				/>
			</PageContentWrapper>
		);
	}

	return (
		<>
			<PageContentWrapper
				pageTitle={ __( 'Cookie Scanner', 'surecookie' ) }
				pageDescription={ __(
					'Scan your website to detect all cookies being used.',
					'surecookie'
				) }
				renderNotice={ <CronDisabledNotice /> }
			>
				<div className="flex flex-col items-start gap-3">
					<div className="flex flex-col gap-6 w-full">
						{ /* Quota banner — remaining scan-runs + Refresh CTA. */ }
						{ quota?.scan_runs?.limit > 0 && (
							<div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-background-secondary px-4 py-3">
								{ ( () => {
									const resetsIn = formatResetsIn(
										quota.resets_at
									);
									return (
										<Text size={ 13 } color="primary">
											{ sprintf(
												/* translators: 1: remaining scans, 2: total daily scans */
												__(
													'You have %1$d of %2$d daily scans remaining',
													'surecookie'
												),
												quota.scan_runs.remaining,
												quota.scan_runs.limit
											) }
											{ resetsIn &&
												` · ${ sprintf(
													/* translators: %s: time until reset (e.g. "4h 22m") */
													__(
														'Resets in %s',
														'surecookie'
													),
													resetsIn
												) }` }
										</Text>
									);
								} )() }
								<Button
									variant="ghost"
									size="xs"
									onClick={ handleRefreshQuota }
									disabled={ isRefreshing }
									icon={
										<RefreshCw
											className={
												isRefreshing
													? 'animate-spin'
													: ''
											}
										/>
									}
									iconPosition="left"
								>
									{ isRefreshing
										? __( 'Refreshing…', 'surecookie' )
										: __( 'Refresh limits', 'surecookie' ) }
								</Button>
							</div>
						) }

						<div className="w-full">
							<SelectWithCustomSearch
								searchFn={ searchPages }
								onChange={ handlePageSelect }
								placeholder={ sprintf(
									/* translators: %d: maximum pages */
									__(
										'Select up to %d pages to scan…',
										'surecookie'
									),
									maxScanPages
								) }
								label={ __( 'Select Pages', 'surecookie' ) }
								combobox
								multiple
								value={ selectedPages.filter( Boolean ) }
							/>
							<Notice
								color={
									selectedPages?.length > maxScanPages
										? 'warning'
										: 'info'
								}
								showIcon
								className="mt-4"
								title={
									selectedPages?.length > maxScanPages
										? sprintf(
											/* translators: %d: maximum pages */
											__(
												'You have selected more than %d pages',
												'surecookie'
											),
											maxScanPages
										  )
										: __(
											'Select the pages you want to scan.',
											'surecookie'
										  )
								}
								message={
									selectedPages?.length > maxScanPages
										? isProActive
											? sprintf(
												/* translators: %d: maximum pages */
												__(
													'Your plan supports scanning up to %d pages. Please remove extra pages to continue.',
													'surecookie'
												),
												maxScanPages
											  )
											: sprintf(
												/* translators: %d: maximum pages */
												__(
													'The free plan supports scanning up to %d pages. To scan additional pages and keep your cookie list updated automatically, join the waitlist.',
													'surecookie'
												),
												maxScanPages
											  )
										: sprintf(
											/* translators: %d: maximum pages */
											__(
												"We'll visit these pages to detect all cookies in use. Allowed %d pages per scan due to resource constraints.",
												'surecookie'
											),
											maxScanPages
										  )
								}
								footer={
									selectedPages?.length > maxScanPages ? (
										<a
											href={
												isProActive
													? scanBoosterUrl
													: upgradeUrl
											}
											target="_blank"
											rel="noopener noreferrer"
											className="!text-link-primary hover:!text-link-primary-hover hover:underline text-sm font-semibold [box-shadow:none]"
										>
											{ isProActive
												? __(
													'Get the Scan Booster add-on',
													'surecookie'
												  )
												: __(
													'Upgrade to Pro',
													'surecookie'
												  ) }
										</a>
									) : null
								}
							/>
						</div>

						{ /* Show upgrade component for require_pro or limit_exceeded errors */ }
						{ scanError?.code === 'require_pro' && <UpgradeCpt /> }

						{ scanError?.code === 'limit_exceeded' && (
							<UpgradeCpt
								title={ __(
									'Daily Limit Reached',
									'surecookie'
								) }
								description={
									scanError?.used && scanError?.limit
										? sprintf(
											/* translators: 1: scans used, 2: scan limit */
											__(
												"You've used %1$d of %2$d daily scans. Your credits will refresh automatically tomorrow.",
												'surecookie'
											),
											scanError.used,
											scanError.limit
										  )
										: __(
											"You've used all your scan credits for today. Your credits will refresh automatically tomorrow.",
											'surecookie'
										  )
								}
								buttonText={
									isProActive
										? __(
											'Get the Scan Booster add-on',
											'surecookie'
										  )
										: __( 'Upgrade Now', 'surecookie' )
								}
								onClickUpgrade={
									isProActive
										? () =>
											window.open(
												scanBoosterUrl,
												'_blank',
												'noopener,noreferrer'
											)
										: undefined
								}
							/>
						) }

						<div className="flex gap-3">
							{ /* Primary action - Start Scan */ }
							<Button
								className={ cn( 'shadow-xs w-fit', {
									'cursor-not-allowed opacity-70':
										isScanning ||
										isScanInProgress ||
										! selectedPages.length ||
										selectedPages?.length > maxScanPages,
								} ) }
								variant="primary"
								onClick={ handleStartScan }
								icon={
									isScanning || isScanInProgress ? (
										<Loader />
									) : (
										<ChevronRight />
									)
								}
								iconPosition="right"
								disabled={
									isScanning ||
									isScanInProgress ||
									! selectedPages.length ||
									! globalVar?.isCronAvailable ||
									selectedPages?.length > maxScanPages
								}
							>
								{ isScanning || isScanInProgress
									? __( 'Scanning…', 'surecookie' )
									: __( 'Start Scan', 'surecookie' ) }
							</Button>

							{ /* View Logs Button - shows when there are logs from any scan */ }
							{ isLogsLoading && isScanInProgress ? (
								<div className="h-9 w-40 rounded-lg bg-background-secondary animate-pulse" />
							) : (
								( hasLogs || isScanInProgress ) && (
									<Button
										variant="outline"
										onClick={ () =>
											setIsLogsDrawerOpen( true )
										}
									>
										{ __(
											'View Scanning Logs',
											'surecookie'
										) }
									</Button>
								)
							) }

							{ /* Cancel Stuck Scan Button */ }
							{ isScanStuck && (
								<Button
									variant="ghost"
									className="text-red-500 hover:text-red-600"
									onClick={ () => cancelScan.mutate() }
									disabled={ cancelScan.isPending }
								>
									{ cancelScan.isPending
										? __( 'Cancelling…', 'surecookie' )
										: __(
											'Cancel Stuck Scan',
											'surecookie'
										  ) }
								</Button>
							) }
						</div>

						<div className="w-full">
							<Text
								as="span"
								size={ 14 }
								weight={ 500 }
								color="primary"
								className="block"
							>
								{ createInterpolateElement(
									__(
										'<p>By scanning you accept our <a>terms, conditions, and policy</a>.</p>',
										'surecookie'
									),
									{
										p: <p className="text-text-tertiary" />,
										a: (
											<a
												aria-label={ __(
													'Privacy Policy',
													'surecookie'
												) }
												className="!text-link-primary hover:!text-link-primary-hover hover:underline inline-block [box-shadow:none] cursor-pointer"
												href={
													window?.surecookieAdminData
														?.privacyPolicyURL ||
													'#'
												}
												target="_blank"
												rel="noopener noreferrer"
											/>
										),
									}
								) }
							</Text>
						</div>
					</div>
				</div>
			</PageContentWrapper>

			<ScanningLogsDrawer
				isOpen={ isLogsDrawerOpen }
				setIsOpen={ setIsLogsDrawerOpen }
				onScanComplete={ handleScanComplete }
			/>
		</>
	);
};

export default ScanCookies;
