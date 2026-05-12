import { __, sprintf } from '@wordpress/i18n';
import {
	createInterpolateElement,
	useCallback,
	useEffect,
	useState,
} from '@wordpress/element';
import { Text, Loader, Button, toast } from '@bsf/force-ui';
import { ChevronRight, RefreshCw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import FooterAction from '@/onboarding/components/FooterAction';
import { useOnboardingNavigation } from '@/onboarding/hooks';
import { SelectWithCustomSearch } from '@/shared/components';
import { searchPagesAPI, abortSearchPages } from '@/admin/services/api';
import { useOnboardingStore } from '@/onboarding/store';
import { Notice, cn, getSureCookieLink, useOnboardingAuth } from '@/shared';
import {
	usePagesScanningMutation,
	useScanQuota,
	AUTH_ERROR_CODES,
} from '@/admin/query/hooks';

const Scan = () => {
	const navigate = useNavigate();
	const { gotoNextStep, gotoPreviousStep } = useOnboardingNavigation();
	const { isAuthenticated } = useOnboardingAuth();
	const [ globalState, dispatch ] = useOnboardingStore();
	const [ isScanning, setIsScanning ] = useState( false );
	const { selectedPages = [] } = globalState;
	const globalVar =
		window?.surecookieAdminData || window?.surecookieOnboardingData;
	// Live quota — same source the main Cookie Scanner screen uses.
	const { quota, plan, isRefreshing, refresh } = useScanQuota();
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

			if ( AUTH_ERROR_CODES.includes( errorCode ) ) {
				// Onboarding has its own connect step; nudge user back there.
				toast.warning(
					__(
						'Your session expired. Please reconnect to continue.',
						'surecookie'
					)
				);
				navigate( '/connect' );
				return;
			}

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

	// Abort any in-flight search request when the component unmounts.
	useEffect( () => {
		return () => {
			abortSearchPages();
		};
	}, [] );

	// searchPagesAPI hits WP core /wp/v2/pages — shape is { id, title: { rendered }, link }.
	const searchPages = useCallback( async ( keyword ) => {
		try {
			const pages = await searchPagesAPI( keyword );
			return pages.map( ( page ) => ( {
				label: page.title?.rendered || __( '(no title)', 'surecookie' ),
				value: page.id,
			} ) );
		} catch ( error ) {
			return [];
		}
	}, [] );

	const handlePageSelect = ( pages ) => {
		dispatch( { selectedPages: pages } );
	};

	// Use TanStack Query mutation for saving settings (Requirement 3.6)
	const scanPagesMutation = usePagesScanningMutation();

	const handleScan = async () => {
		// Check authentication first.
		if ( ! isAuthenticated ) {
			toast.warning( __( 'Connect Required', 'surecookie' ), {
				description: __(
					'Please connect your account to get free scanning credits.',
					'surecookie'
				),
			} );
			// Navigate back to connect step.
			navigate( '/connect' );
			return;
		}

		if ( isScanning || ! selectedPages.length ) {
			return;
		}
		setIsScanning( true );

		// Inform the user and dispatch a start event for other parts of the app to react to
		toast.info( __( 'Scan Started!', 'surecookie' ), {
			description: __(
				'SureCookie is scanning your pages for cookies. This may take a few minutes.',
				'surecookie'
			),
		} );

		try {
			await scanPagesMutation.mutateAsync( selectedPages );
			gotoNextStep();
		} catch ( error ) {
			toast.error( error.message || 'Network error occurred' );
		}
	};

	return (
		<div className="space-y-8">
			<div className="space-y-1">
				<Text as="h3" size={ 24 } weight={ 600 }>
					{ __( 'Run a Quick Privacy Scan', 'surecookie' ) }
				</Text>
				<Text as="p" size={ 14 } weight={ 400 } color="secondary">
					{ createInterpolateElement(
						__(
							'SureCookie will scan your website, detect all cookies, and categorize them automatically.<br/> This helps you stay compliant without spending hours identifying scripts manually.',
							'surecookie'
						),
						{
							br: <br />,
						}
					) }
				</Text>
			</div>

			{ ! isAuthenticated && (
				<Notice
					color="warning"
					showIcon
					title={ __( 'Account not connected', 'surecookie' ) }
					message={ createInterpolateElement(
						__(
							'Please <a>go back</a> and connect your SureCookie account to enable cookie scanning.',
							'surecookie'
						),
						{
							a: (
								<Link
									to="/connect"
									className="!text-link-primary hover:!text-link-primary-hover hover:underline"
								/>
							),
						}
					) }
				/>
			) }

			<div
				className={ cn(
					'flex flex-col gap-4 w-full',
					! isAuthenticated &&
						'opacity-50 pointer-events-none select-none'
				) }
			>
				{ /* Quota banner — visible once authenticated and SaaS returned a non-zero limit. */ }
				{ isAuthenticated && quota?.scan_runs?.limit > 0 && (
					<div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-background-secondary px-4 py-3">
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
						</Text>
						<Button
							variant="ghost"
							size="xs"
							onClick={ handleRefreshQuota }
							disabled={ isRefreshing }
							icon={
								<RefreshCw
									className={
										isRefreshing ? 'animate-spin' : ''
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
						value={ selectedPages }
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
										'SureCookie platform will visit them like real users to detect all cookies in use. Allowed %d pages per scan due to resource constraints.',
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
											: getSureCookieLink(
												'pricing_onboarding_scan',
												'pricing/'
											  )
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
										: __( 'Upgrade to Pro', 'surecookie' ) }
								</a>
							) : null
						}
					/>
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
								'<p>By scanning you accept our <a>terms conditions & policy</a>.</p>',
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
											window?.surecookieOnboardingData
												?.privacyPolicyURL || '#'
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

			<FooterAction
				className="mt-8 md:!mt-8"
				nextButtonProps={ {
					label: isScanning
						? __( 'Scanning…', 'surecookie' )
						: __( 'Start Scan', 'surecookie' ),
					onClick: handleScan,
					className: cn(
						( ! isAuthenticated ||
							! selectedPages.length ||
							selectedPages?.length > maxScanPages ) &&
							'cursor-not-allowed opacity-70'
					),
					disabled:
						! isAuthenticated ||
						isScanning ||
						! selectedPages.length ||
						! globalVar?.isCronAvailable ||
						selectedPages?.length > maxScanPages,
					icon: isScanning ? (
						<Loader variant="secondary" />
					) : (
						<ChevronRight />
					),
				} }
				skipButtonProps={ {
					label: __( 'Skip', 'surecookie' ),
					onClick: gotoNextStep,
				} }
				prevButtonProps={ {
					label: __( 'Back', 'surecookie' ),
					onClick: gotoPreviousStep,
				} }
			/>
		</div>
	);
};

export default Scan;
