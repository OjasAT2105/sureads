import { __, sprintf } from '@wordpress/i18n';
import {
	useEffect,
	useRef,
	useState,
	createInterpolateElement,
} from '@wordpress/element';
import { EntityDrawer } from '@/shared/components';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getScanningLogsAPI } from '@/admin/services/api';
import { queryKeys } from '@/admin/query/queryKeys';
import { useScanStatus, useCancelScan } from '@/admin/query/hooks';
import { toast, Button, Text } from '@bsf/force-ui';
import { Copy, Check, AlertTriangle } from 'lucide-react';
import { cn } from '@/shared/utils';
import { Notice, getSureCookieLink } from '@/shared';

/**
 * Format elapsed seconds into a human-readable string (e.g. "2m 30s").
 *
 * @param {number} seconds Total seconds elapsed.
 * @return {string} Formatted time string.
 */
const formatElapsedTime = ( seconds ) => {
	if ( ! seconds || seconds < 0 ) {
		return '0s';
	}
	const mins = Math.floor( seconds / 60 );
	const secs = seconds % 60;
	if ( mins === 0 ) {
		return `${ secs }s`;
	}
	return `${ mins }m ${ secs }s`;
};

/**
 * Derive a human-readable scan stage from progress data.
 * Prefers `progress.current_phase` from the SaaS; falls back to the old
 * status-based heuristic when the SaaS hasn't been upgraded yet.
 *
 * @param {Object} scanStatus The scan status data from the API.
 * @return {string} Human-readable stage label.
 */
const getScanStageLabel = ( scanStatus ) => {
	if ( ! scanStatus?.in_progress ) {
		return __( 'Complete', 'surecookie' );
	}

	const progress = scanStatus?.progress;
	const phase = progress?.current_phase;
	const totalPages = progress?.total_pages || scanStatus?.pages_count || 0;
	const pagesProcessed =
		progress?.pages_processed ?? progress?.completed_pages ?? 0;

	switch ( phase ) {
		case 'queued':
			return __( 'Queued…', 'surecookie' );
		case 'initializing':
			return __( 'Starting scan…', 'surecookie' );
		case 'capturing':
			if ( totalPages > 0 ) {
				// Show "page N of M" — cap at total to avoid "6 of 5" when processed races ahead.
				const currentIndex = Math.min( pagesProcessed + 1, totalPages );
				return sprintf(
					/* translators: 1: current page index, 2: total pages */
					__( 'Scanning page %1$d of %2$d…', 'surecookie' ),
					currentIndex,
					totalPages
				);
			}
			return __( 'Scanning pages…', 'surecookie' );
		case 'analyzing':
			return __( 'Analyzing cookies…', 'surecookie' );
		case 'finalizing':
			return __( 'Finalizing…', 'surecookie' );
		case 'completed':
			return __( 'Complete', 'surecookie' );
		case 'failed':
			return __( 'Scan failed', 'surecookie' );
	}

	// Back-compat for a SaaS that hasn't rolled out phase tracking yet.
	const status = scanStatus.status;
	if ( status === 'queued' ) {
		return __( 'Queued…', 'surecookie' );
	}
	if ( progress && progress.completed_pages > 0 ) {
		return __( 'Scanning pages…', 'surecookie' );
	}
	if ( status === 'running' ) {
		return __( 'Starting scan…', 'surecookie' );
	}
	return __( 'In progress…', 'surecookie' );
};

/**
 * Progress section displayed above the logs textarea.
 * @param {Object} root0
 * @param {Object} root0.scanStatus
 */
const ScanProgressSection = ( { scanStatus } ) => {
	const progress = scanStatus?.progress;
	const totalPages = progress?.total_pages || scanStatus?.pages_count || 0;
	const completedPages = progress?.completed_pages || 0;
	const failedPages = progress?.failed_pages || 0;

	// Prefer server `progress.percent`; fall back to pages-complete ratio for older SaaS.
	const serverPercent =
		typeof progress?.percent === 'number' ? progress.percent : null;
	const fallbackPercent =
		totalPages > 0
			? Math.round( ( completedPages / totalPages ) * 100 )
			: 0;
	// Optimistic baseline: once the drawer is showing an in-progress scan,
	// floor the bar at 5 % so it never renders at 0 (which feels stuck).
	const rawPercent = serverPercent ?? fallbackPercent;
	const percentage = scanStatus?.in_progress
		? Math.max( rawPercent, 5 )
		: rawPercent;

	// Stalled detection: when percent hasn't advanced between polls, stripe the bar.
	// Hooks must stay above any conditional return.
	const lastPercentRef = useRef( null );
	const [ isStalled, setIsStalled ] = useState( false );
	useEffect( () => {
		if ( ! scanStatus?.in_progress ) {
			setIsStalled( false );
			lastPercentRef.current = null;
			return;
		}
		// Skip the comparison on the first in-progress render so a stale ref
		// doesn't false-trigger striping before any poll has happened.
		if (
			lastPercentRef.current !== null &&
			percentage === lastPercentRef.current
		) {
			setIsStalled( true );
		} else {
			setIsStalled( false );
			lastPercentRef.current = percentage;
		}
	}, [ percentage, scanStatus?.in_progress ] );

	if ( ! scanStatus?.in_progress && scanStatus?.status === 'idle' ) {
		return null;
	}

	const stageLabel = getScanStageLabel( scanStatus );
	const elapsed = scanStatus?.elapsed || 0;
	const estimatedRemaining = scanStatus?.estimated_remaining_seconds || null;

	return (
		<div className="bg-background-secondary border border-border-subtle rounded-lg p-4 mb-4 space-y-2">
			{ /* Stage label + elapsed time */ }
			<div className="flex items-center justify-between">
				<Text size={ 14 } weight={ 600 } color="primary">
					{ stageLabel }
				</Text>
				<Text size={ 13 } color="tertiary" className="font-mono">
					{ formatElapsedTime( elapsed ) }
				</Text>
			</div>

			{ /* Progress bar — always visible while scanning so the bar never jumps 0→100. */ }
			<>
				<div
					className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700 overflow-hidden"
					role="progressbar"
					aria-valuenow={ percentage }
					aria-valuemin={ 0 }
					aria-valuemax={ 100 }
					aria-label={ __( 'Scan progress', 'surecookie' ) }
				>
					<div
						className={ cn(
							'bg-brand-primary-600 h-2 rounded-full transition-all duration-500 ease-out',
							isStalled && 'surecookie-progress-striped'
						) }
						style={ {
							width: `${ Math.max( percentage, 2 ) }%`,
						} }
					/>
				</div>

				{ /* Stats line */ }
				<div className="flex items-center justify-between">
					<Text size={ 13 } color="secondary">
						{ totalPages > 0
							? sprintf(
								/* translators: 1: completed pages, 2: total pages */
								__(
									'%1$d of %2$d pages scanned',
									'surecookie'
								),
								completedPages,
								totalPages
							  )
							: __( 'Preparing scan…', 'surecookie' ) }
						{ estimatedRemaining && scanStatus?.in_progress
							? sprintf(
								/* translators: %s: estimated time remaining */
								__( '· ~%s left', 'surecookie' ),
								formatElapsedTime( estimatedRemaining )
							  )
							: '' }
					</Text>
					<Text
						size={ 13 }
						weight={ 600 }
						color="secondary"
						className="font-mono"
					>
						{ `${ percentage }%` }
					</Text>
				</div>
			</>

			{ /* Per-page failure details */ }
			{ failedPages > 0 && scanStatus?.error_details?.length > 0 && (
				<div className="mt-2 pt-2 border-t border-border-subtle space-y-1">
					{ scanStatus.error_details.map( ( detail, index ) => (
						<div
							key={ index }
							className="flex items-start gap-2 text-sm"
						>
							<AlertTriangle
								size={ 14 }
								className="text-amber-500 mt-0.5 shrink-0"
							/>
							<div className="min-w-0">
								<Text
									size={ 13 }
									color="primary"
									className="font-mono truncate block"
								>
									{ detail.url }
								</Text>
								<Text size={ 12 } color="tertiary">
									{ detail.error }
								</Text>
							</div>
						</div>
					) ) }
				</div>
			) }
		</div>
	);
};

const ScanningLogsDrawer = ( { isOpen, setIsOpen, onScanComplete } ) => {
	const hasShownCompletionToast = useRef( false );
	const logsContainerRef = useRef( null );
	const isUserAtBottom = useRef( true );
	const [ isShowingFinalLogs, setIsShowingFinalLogs ] = useState( false );
	const [ copied, setCopied ] = useState( false );
	const cancelScan = useCancelScan();
	const queryClient = useQueryClient();

	// Get scan status to detect completion
	const { data: scanStatus } = useScanStatus();

	// Determine if we should still poll for logs
	// Keep polling if scan is in progress OR if we're in the 5-second final logs viewing period
	const shouldPollLogs = scanStatus?.in_progress || isShowingFinalLogs;
	const isScanStuck = scanStatus?.isStuck || false;

	// Fetch logs with automatic refresh while scanning
	const { data: logsData, refetch } = useQuery( {
		queryKey: queryKeys.siteScanner.logs(),
		queryFn: async () => {
			const response = await getScanningLogsAPI();
			return response.data || [];
		},
		// Poll every 6 seconds while scan is in progress OR during final logs viewing period
		refetchInterval: shouldPollLogs ? 6000 : false,
		staleTime: 0,
		enabled: isOpen, // Only fetch when drawer is open
	} );

	// Refetch logs when drawer opens to ensure latest data
	useEffect( () => {
		if ( isOpen ) {
			refetch();
		}
	}, [ isOpen, refetch ] );

	const logs = logsData || [];
	const scanningStatus = logs.join( '\n' );

	// Handle scroll position tracking
	const handleScroll = () => {
		if ( logsContainerRef.current ) {
			const { scrollTop, scrollHeight, clientHeight } =
				logsContainerRef.current;
			// Consider user at bottom if within 50px of the bottom
			isUserAtBottom.current =
				scrollHeight - scrollTop - clientHeight < 50;
		}
	};

	// Auto-scroll to bottom when logs update (only if user is at bottom)
	useEffect( () => {
		if ( logsContainerRef.current && isUserAtBottom.current ) {
			logsContainerRef.current.scrollTop =
				logsContainerRef.current.scrollHeight;
		}
	}, [ scanningStatus ] );

	// When scan completes, show appropriate toast and handle cleanup
	useEffect( () => {
		if (
			scanStatus &&
			! scanStatus.in_progress &&
			scanStatus.status !== 'idle' &&
			! hasShownCompletionToast.current
		) {
			// Scan just completed
			hasShownCompletionToast.current = true;
			setIsShowingFinalLogs( true );

			// Show warning toast if some pages failed, success otherwise.
			const errorDetails = scanStatus.error_details || [];
			const completedWithErrors = errorDetails.length > 0;
			if ( completedWithErrors ) {
				toast.warning(
					__( 'Scan Completed with Errors', 'surecookie' ),
					{
						description: sprintf(
							/* translators: %d: number of failed pages */
							__(
								'%d page(s) could not be scanned. Check the logs for details.',
								'surecookie'
							),
							errorDetails.length
						),
					}
				);
			} else {
				toast.success( __( 'Scan Completed!', 'surecookie' ), {
					description: __(
						'Cookie scan has been completed successfully.',
						'surecookie'
					),
				} );
			}

			// Invalidate the scanned-cookies cache so the parent page and the
			// All Cookies view pick up the freshly scanned data on next read.
			queryClient.invalidateQueries( {
				queryKey: queryKeys.cookies.scanned(),
			} );

			// Give the user 5 seconds to read the final log output, then close.
			const timer = setTimeout( () => {
				setIsShowingFinalLogs( false );
				if ( onScanComplete ) {
					onScanComplete();
				}
			}, 5000 );

			return () => clearTimeout( timer );
		}

		// Reset toast flag when scan starts again
		if ( scanStatus?.in_progress ) {
			hasShownCompletionToast.current = false;
			setIsShowingFinalLogs( false );
		}
	}, [
		scanStatus?.in_progress,
		scanStatus?.status,
		scanStatus?.error_details,
		onScanComplete,
		queryClient,
	] );

	const handleCopyToClipboard = async () => {
		if ( ! scanningStatus ) {
			return;
		}

		try {
			// Modern Navigator Clipboard API (Requires HTTPS)
			if ( navigator?.clipboard && window.isSecureContext ) {
				await navigator.clipboard.writeText( scanningStatus );
				onCopySuccess();
			} else {
				throw new Error(
					'Secure context or Clipboard API unavailable'
				);
			}
		} catch ( err ) {
			// Fallback for non-HTTPS or failure
			fallbackCopyAlternative();
		}

		function onCopySuccess() {
			setCopied( true );
			toast.success( __( 'Logs copied to clipboard!', 'surecookie' ) );
			setTimeout( () => setCopied( false ), 2000 );
		}

		function fallbackCopyAlternative() {
			try {
				const textArea = document.createElement( 'textarea' );
				textArea.value = scanningStatus;
				textArea.style.position = 'fixed';
				textArea.style.left = '-9999px';
				textArea.style.top = '-9999px';
				document.body.appendChild( textArea );
				textArea.focus();
				textArea.select();
				const successful = document.execCommand( 'copy' );
				document.body.removeChild( textArea );

				if ( successful ) {
					onCopySuccess();
				}
			} catch ( err ) {
				toast.error(
					__( 'Could not copy logs automatically.', 'surecookie' )
				);
			}
		}
	};

	const handleCancel = () => {
		setIsOpen( false );
	};

	return (
		<EntityDrawer
			isOpen={ isOpen }
			setIsOpen={ setIsOpen }
			title={ __( 'Latest Scanning Logs', 'surecookie' ) }
			description={ __(
				'View logs from the most recent cookie scanning process.',
				'surecookie'
			) }
			onCancel={ handleCancel }
			panelClassName="w-full max-w-2xl"
		>
			<div className="flex flex-col h-full relative">
				{ /* Progress Section — always visible above logs */ }
				<ScanProgressSection scanStatus={ scanStatus } />

				{ scanningStatus && (
					<div className="relative mb-4">
						<Button
							size="xs"
							variant="ghost"
							className={ cn(
								'absolute top-2 right-2 bg-background-inverse text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-colors',
								{ 'text-green-400': copied }
							) }
							onClick={ handleCopyToClipboard }
							icon={
								copied ? (
									<Check size={ 14 } />
								) : (
									<Copy size={ 14 } />
								)
							}
						>
							{ copied
								? __( 'Copied', 'surecookie' )
								: __( 'Copy', 'surecookie' ) }
						</Button>
						<div
							ref={ logsContainerRef }
							onScroll={ handleScroll }
							className="font-mono text-sm w-full bg-background-inverse text-background-tertiary text-slate-300 p-3 rounded-md overflow-y-auto border border-border-subtle max-h-[400px] whitespace-pre-wrap break-words"
							aria-label={ __(
								'This field contains the scanning status results only.',
								'surecookie'
							) }
						>
							{ scanningStatus }
						</div>
					</div>
				) }

				{ /* Stuck Scan Warning — with diagnostics */ }
				{ isScanStuck && (
					<Notice
						color="warning"
						showIcon
						className="mb-4"
						title={ __( 'Scan appears stuck', 'surecookie' ) }
						message={
							<>
								<Text
									as="p"
									size={ 13 }
									color="secondary"
									className="mb-2"
								>
									{ scanStatus?.progress
										? sprintf(
											/* translators: 1: completed pages, 2: total pages, 3: elapsed time */
											__(
												'%1$d of %2$d pages scanned after %3$s with no recent progress.',
												'surecookie'
											),
											scanStatus.progress
												.completed_pages || 0,
											scanStatus.progress
												.total_pages || 0,
											formatElapsedTime(
												scanStatus.elapsed
											)
										  )
										: sprintf(
											/* translators: %s: elapsed time */
											__(
												'No progress detected after %s.',
												'surecookie'
											),
											formatElapsedTime(
												scanStatus?.elapsed
											)
										  ) }
								</Text>
								<Text
									as="p"
									size={ 13 }
									color="tertiary"
									className="mb-0"
								>
									{ __(
										'Possible causes: scan server under heavy load, your site is unreachable from our scanner, or a page caused a browser timeout.',
										'surecookie'
									) }
								</Text>
							</>
						}
						footer={
							<div className="flex items-center gap-2">
								<Button
									size="xs"
									variant="ghost"
									className="text-red-500 hover:text-red-600"
									onClick={ () => cancelScan.mutate() }
									disabled={ cancelScan.isPending }
								>
									{ cancelScan.isPending
										? __( 'Cancelling…', 'surecookie' )
										: __( 'Cancel Scan', 'surecookie' ) }
								</Button>
								{ scanningStatus && (
									<Button
										size="xs"
										variant="ghost"
										onClick={ handleCopyToClipboard }
										icon={ <Copy size={ 12 } /> }
									>
										{ __(
											'Copy Logs for Support',
											'surecookie'
										) }
									</Button>
								) }
							</div>
						}
					/>
				) }

				{ /* Permanent info notice pointing users to the All Cookies page */ }
				<Notice
					color="info"
					showIcon
					className="mb-4"
					message={ createInterpolateElement(
						__(
							'Once the scan is complete, your cookies will appear under <a>All Cookies</a>.',
							'surecookie'
						),
						{
							a: (
								<Link
									to="/cookie-manager/create"
									className="!text-link-primary hover:!text-link-primary-hover hover:underline"
								/>
							),
						}
					) }
				/>

				{ /* Quick Tips Section — with scan-specific troubleshooting guidance */ }
				<div className="p-4 bg-background-secondary border border-border-subtle rounded-lg space-y-3">
					<Text size={ 14 } weight={ 600 } color="primary">
						{ createInterpolateElement(
							__( '<span></span> Quick Tips:', 'surecookie' ),
							{
								span: <span className="mr-2">💡</span>,
							}
						) }
					</Text>

					<ul className="ml-3 space-y-1.5 my-0 list-disc list-inside">
						<li className="m-0">
							<Text as="span" size={ 14 } color="secondary">
								{ __(
									'Your scan limit will reset tomorrow.',
									'surecookie'
								) }
							</Text>
						</li>
						<li className="m-0">
							<Text as="span" size={ 14 } color="secondary">
								{ __(
									'The scan runs in the background - you can safely navigate away.',
									'surecookie'
								) }
							</Text>
						</li>
						<li className="m-0">
							<Text as="span" size={ 14 } color="secondary">
								{ __(
									'Make sure your site is publicly accessible (not behind basic auth or maintenance mode).',
									'surecookie'
								) }
							</Text>
						</li>
						<li className="m-0">
							<Text as="span" size={ 14 } color="secondary">
								{ __(
									'Check if a firewall or security plugin is blocking external requests to your site.',
									'surecookie'
								) }
							</Text>
						</li>
						<li className="m-0">
							<Text as="span" size={ 14 } color="secondary">
								{ __(
									'Pages with heavy JavaScript may take longer to scan. If scanning fails repeatedly, try fewer pages.',
									'surecookie'
								) }
							</Text>
						</li>
						<li className="m-0">
							<Text as="span" size={ 14 } color="secondary">
								{ createInterpolateElement(
									__(
										'If issues persist, copy the logs and <a>contact our support team.</a>',
										'surecookie'
									),
									{
										a: (
											<a
												href={ getSureCookieLink(
													'scanning_logs_support',
													'support/'
												) }
												target="_blank"
												rel="noreferrer"
												className="text-blue-500 hover:underline"
											>
												{ __(
													'contact our support team',
													'surecookie'
												) }
											</a>
										),
									}
								) }
							</Text>
						</li>
					</ul>
				</div>
			</div>
		</EntityDrawer>
	);
};

export default ScanningLogsDrawer;
