import { __ } from '@wordpress/i18n';
import { useEffect, useRef, useState } from '@wordpress/element';
import { Container, Skeleton, Pagination, Text, Select } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import { useConsentLogs, useUniqueCountries } from '@/admin/query/hooks';
import LogsTable from '@/components/ConsentLogs/LogsTable';
import LogsPieChart from '@/components/ConsentLogs/LogsPieChart';
import { usePagination } from './usePagination';
import useDeleteConsentLogDialog from './useDeleteConsentLogDialog';
import DeleteConsentLogDialog from './DeleteConsentLogDialog';

const ConsentLogs = () => {
	// Bulk selection state
	const [ selectedLogs, setSelectedLogs ] = useState( [] );

	// Search input state (immediate) and debounce timer
	const [ searchInput, setSearchInput ] = useState( '' );
	const searchTimerRef = useRef( null );

	// Filter state
	const [ filters, setFilters ] = useState( {
		search: '',
		action: '',
		country: '',
	} );

	// Use settings from context for consent_logging_enabled check
	const { isLoading: settingsLoading, getCurrentValue } = useSettings();
	const consentLoggingEnabled = !! getCurrentValue(
		'consent_logging_enabled'
	);

	// Initialize state for totalLogs to use in pagination
	const [ totalLogs, setTotalLogs ] = useState( 0 );
	const [ perPage, setPerPage ] = useState( 10 );
	const perPageOptions = [ 10, 20, 50, 100 ];

	// Use pagination hook - totalItems will be updated from query data
	const pagination = usePagination( {
		initialPage: 1,
		perPage,
		totalItems: totalLogs,
		siblingCount: 1,
	} );

	// Fetch unique countries for filter dropdown
	const { data: countries = [], isLoading: countriesLoading } =
		useUniqueCountries();

	// Update the query when page or filters change
	const shouldFetchConsentLogs = ! settingsLoading && consentLoggingEnabled;

	const { data: paginatedData, isLoading: logsLoading } = useConsentLogs( {
		page: pagination.currentPage,
		perPage: pagination.perPage,
		enabled: shouldFetchConsentLogs,
		filters,
	} );

	// Update totalLogs when data changes
	useEffect( () => {
		if ( paginatedData?.total !== undefined ) {
			setTotalLogs( paginatedData.total );
		}
	}, [ paginatedData?.total ] );

	const currentConsentLogs = paginatedData?.logs || [];

	// Delete dialog hook for single delete
	const {
		deleteDialog,
		openDeleteDialog,
		openBulkDeleteDialog,
		closeDeleteDialog,
		confirmDelete,
	} = useDeleteConsentLogDialog( {
		paginationContext: {
			currentPage: pagination.currentPage,
			perPage: pagination.perPage,
			totalItems: totalLogs,
		},
		currentLogs: currentConsentLogs,
		onNavigate: ( targetPage ) => pagination.goToPage( targetPage ),
		onAfterDelete: () => setSelectedLogs( [] ),
	} );

	const consentData = consentLoggingEnabled
		? paginatedData?.chartData || []
		: [];
	const totalConsents = consentLoggingEnabled ? totalLogs : 0;
	const shouldShowPieChartColumn = settingsLoading || consentLoggingEnabled;

	// Handle filter changes
	const handleSearchChange = ( value ) => {
		setSearchInput( value );

		// Debounce the actual filter update
		if ( searchTimerRef.current ) {
			clearTimeout( searchTimerRef.current );
		}
		searchTimerRef.current = setTimeout( () => {
			setFilters( ( prev ) => ( { ...prev, search: value } ) );
			pagination.goToPage( 1 );
		}, 300 );
	};

	const handleActionChange = ( value ) => {
		setFilters( ( prev ) => ( { ...prev, action: value } ) );
		pagination.goToPage( 1 ); // Reset to first page when filtering
	};

	const handleCountryChange = ( value ) => {
		setFilters( ( prev ) => ( { ...prev, country: value } ) );
		pagination.goToPage( 1 ); // Reset to first page when filtering
	};

	const handleClearFilters = () => {
		if ( searchTimerRef.current ) {
			clearTimeout( searchTimerRef.current );
		}
		setSearchInput( '' );
		setFilters( {
			search: '',
			action: '',
			country: '',
		} );
		pagination.goToPage( 1 );
	};

	const hasActiveFilters =
		filters.search || filters.action || filters.country;

	// Handle page change
	const handlePageChange = ( page ) => {
		pagination.goToPage( page );
		setSelectedLogs( [] ); // Clear selection when changing pages
	};

	const handlePerPageChange = ( value ) => {
		const nextPerPage = Number( value );
		if ( ! Number.isFinite( nextPerPage ) || nextPerPage <= 0 ) {
			return;
		}
		setPerPage( nextPerPage );
		pagination.goToPage( 1 );
		setSelectedLogs( [] );
	};

	// Handle bulk selection
	const handleSelectAll = ( checked ) => {
		if ( checked ) {
			setSelectedLogs( currentConsentLogs.map( ( log ) => log.id ) );
		} else {
			setSelectedLogs( [] );
		}
	};

	const handleSelectLog = ( checked, logId ) => {
		if ( checked ) {
			setSelectedLogs( ( prev ) => [ ...prev, logId ] );
		} else {
			setSelectedLogs( ( prev ) =>
				prev.filter( ( id ) => id !== logId )
			);
		}
	};

	// Handle bulk delete via confirmation dialog
	const handleBulkDelete = () => {
		if ( selectedLogs.length === 0 ) {
			return;
		}

		openBulkDeleteDialog( selectedLogs );
	};

	return (
		<>
			<Container
				className="h-full pb-8 max-[1920px]:max-w-full mx-auto box-content bg-background-secondary gap-6"
				cols={ 12 }
				containerType="grid"
				gap="2xl"
			>
				<Container.Item
					className={ `col-span-12 ${
						shouldShowPieChartColumn ? 'lg:col-span-8' : ''
					}` }
				>
					<LogsTable
						skeletonRowCount={ pagination.perPage }
						title={
							consentLoggingEnabled
								? __( 'Consent Logs', 'surecookie' )
								: ''
						}
						isLogsPage={ true }
						currentPage={ pagination.currentPage }
						selectedLogs={ selectedLogs }
						onSelectAll={ handleSelectAll }
						onSelectLog={ handleSelectLog }
						totalLogs={ totalLogs }
						onBulkDelete={ handleBulkDelete }
						bulkDeletePending={
							deleteDialog.mode === 'bulk' &&
							deleteDialog.deleting
						}
						consentLogs={ currentConsentLogs }
						isLoadingLogs={ logsLoading }
						enableBulkActions
						showActions={ true }
						onDelete={ openDeleteDialog }
						enabledConsentLogging={ consentLoggingEnabled }
						isLoadingSettings={ settingsLoading }
						searchInput={ searchInput }
						onSearchChange={ handleSearchChange }
						filters={ filters }
						onActionChange={ handleActionChange }
						onCountryChange={ handleCountryChange }
						countries={ countries }
						countriesLoading={ countriesLoading }
						hasActiveFilters={ !! hasActiveFilters }
						onClearFilters={ handleClearFilters }
						renderFooter={
							<div className="flex items-center justify-between gap-3 flex-wrap">
								<div className="flex items-center gap-3 whitespace-nowrap">
									<Text
										className="inline-flex items-center whitespace-nowrap"
										size={ 14 }
										weight={ 400 }
										color="tertiary"
									>
										{ __( 'Page', 'surecookie' ) }{ ' ' }
										{ pagination.currentPage }{ ' ' }
										{ __( 'of', 'surecookie' ) }{ ' ' }
										{ pagination.totalPages || 1 }
									</Text>
									<Select
										size="sm"
										value={ String( perPage ) }
										onChange={ handlePerPageChange }
									>
										<Select.Button className="min-w-[92px] whitespace-nowrap">
											{ perPage }
										</Select.Button>
										<Select.Options>
											{ perPageOptions.map(
												( option ) => (
													<Select.Option
														key={ option }
														value={ String(
															option
														) }
													>
														{ option }
													</Select.Option>
												)
											) }
										</Select.Options>
									</Select>
								</div>
								<Pagination
									className="w-fit [&_li]:m-0"
									aria-label={ __(
										'Consent Logs Pagination',
										'surecookie'
									) }
								>
									<Pagination.Content>
										<Pagination.Previous
											onClick={ () =>
												pagination.goToPreviousPage()
											}
											disabled={
												! pagination.canGoToPreviousPage
											}
										/>
										{ pagination.paginationRange.map(
											( page, index ) => {
												if ( page === 'ellipsis' ) {
													return (
														<Pagination.Ellipsis
															key={ `ellipsis-${ index }` }
														/>
													);
												}
												return (
													<Pagination.Item
														key={ page }
														isActive={
															page ===
															pagination.currentPage
														}
														onClick={ () =>
															handlePageChange(
																page
															)
														}
													>
														{ page }
													</Pagination.Item>
												);
											}
										) }
										<Pagination.Next
											onClick={ () =>
												pagination.goToNextPage()
											}
											disabled={
												! pagination.canGoToNextPage
											}
										/>
									</Pagination.Content>
								</Pagination>
							</div>
						}
					/>
				</Container.Item>

				{ shouldShowPieChartColumn && (
					<Container.Item className="col-span-12 lg:col-span-4 flex flex-col gap-6">
						<div className="relative w-full h-fit border border-solid rounded-xl border-border-subtle p-4 shadow-sm bg-background-primary gap-3">
							{ settingsLoading && (
								<div className="bg-background-primary rounded-md p-4 shadow-sm w-full h-full flex items-center gap-4">
									<Skeleton className="h-28 w-28 rounded-full shrink-0" />
									<div className="flex flex-col gap-2 flex-1">
										<Skeleton className="h-4 w-full" />
										<Skeleton className="h-4 w-3/4" />
										<Skeleton className="h-4 w-1/2" />
									</div>
								</div>
							) }
							{ ! settingsLoading && (
								<LogsPieChart
									data={ consentData }
									total={ totalConsents }
								/>
							) }
						</div>
					</Container.Item>
				) }
			</Container>

			<DeleteConsentLogDialog
				deleteDialog={ deleteDialog }
				onClose={ closeDeleteDialog }
				onConfirmDelete={ confirmDelete }
			/>
		</>
	);
};

export default ConsentLogs;
