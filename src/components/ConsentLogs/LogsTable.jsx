import { __, sprintf } from '@wordpress/i18n';
import {
	Container,
	Button,
	Text,
	Badge,
	Table,
	Input,
	Select,
} from '@bsf/force-ui';
import {
	ArrowUpRightIcon,
	LogsIcon,
	FileDownIcon,
	Trash2,
	Search,
	X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
	formatDateTime,
	getStatusDisplay,
	getStatusColor,
	maskIpForDisplay,
} from '@/shared/utils/helpers';
import { Tooltip } from '@/components';
import useDetailsDrawer from './useDetailsDrawer';
import ConsentLogDetailsDrawer from './ConsentLogDetailsDrawer';
import LogsTableSkeleton from './LogsTableSkeleton';
import LogsTableEmptyState from './LogsTableEmptyState';
import {
	generateConsentLogPdf,
	generateSessionConsentLogPdf,
} from './generatePdf';
import { useCookieCategories } from '@/admin/query/hooks';
import { getConsentLogPdfPrerequisites } from '@/public/services/apis';
import { createInterpolateElement } from '@wordpress/element';

const actionLabels = {
	accepted: __( 'Accepted', 'surecookie' ),
	declined: __( 'Declined', 'surecookie' ),
	partially_accepted: __( 'Partially Accepted', 'surecookie' ),
};

const actionOptions = [ '', 'accepted', 'declined', 'partially_accepted' ];

/**
 * LogsTable component to display consent logs in a table format.
 * @param {Object}               props                       - Component props
 * @param {number}               props.skeletonRowCount      - Number of skeleton rows to show when loading
 * @param {string}               props.title                 - Title of the logs table
 * @param {boolean}              props.isLogsPage            - Whether this table is on the main logs page
 * @param {Array}                props.selectedLogs          - Array of selected log IDs for bulk actions
 * @param {Function}             props.onSelectAll           - Callback when select all checkbox is toggled
 * @param {Function}             props.onSelectLog           - Callback when individual log selection is toggled
 * @param {Function}             props.onBulkDelete          - Callback to trigger bulk delete action
 * @param {boolean}              props.bulkDeletePending     - Whether a bulk delete action is in progress
 * @param {Array}                props.consentLogs           - Array of consent log objects to display
 * @param {boolean}              props.isLoadingLogs         - Whether the logs are currently loading
 * @param {Function|JSX.Element} props.renderFooter          - Footer content or render function for the table
 * @param {boolean}              props.enableBulkActions     - Whether to enable bulk action checkboxes
 * @param {boolean}              props.showActions           - Whether to show the actions column (default: false)
 * @param {Function}             props.onDelete              - Callback when delete button is clicked for a log
 * @param {boolean}              props.enabledConsentLogging - Whether consent logging is enabled
 * @param {boolean}              props.isLoadingSettings     - Whether settings are loading
 * @param {string}               props.searchInput           - Current search text for logs filtering
 * @param {Function}             props.onSearchChange        - Callback when search text changes
 * @param {Object}               props.filters               - Current action/country filter values
 * @param {Function}             props.onActionChange        - Callback when action filter changes
 * @param {Function}             props.onCountryChange       - Callback when country filter changes
 * @param {Array<string>}        props.countries             - Available countries for the country filter
 * @param {boolean}              props.countriesLoading      - Whether country filter options are loading
 * @param {boolean}              props.hasActiveFilters      - Whether any filter is currently active
 * @param {Function}             props.onClearFilters        - Callback to reset all active filters
 * @return {JSX.Element} The LogsTable component
 */
const LogsTable = ( {
	skeletonRowCount = 5,
	title,
	isLogsPage = false,
	selectedLogs = [],
	onSelectAll,
	onSelectLog,
	onBulkDelete,
	bulkDeletePending = false,
	consentLogs = [],
	isLoadingLogs = false,
	renderFooter,
	enableBulkActions = false,
	showActions = false,
	onDelete,
	enabledConsentLogging = true,
	isLoadingSettings = false,
	searchInput = '',
	onSearchChange,
	filters = { action: '', country: '' },
	onActionChange,
	onCountryChange,
	countries = [],
	countriesLoading = false,
	hasActiveFilters = false,
	onClearFilters,
} ) => {
	const navigate = useNavigate();
	const hasSelectedLogs = selectedLogs.length > 0;
	const canShowHeaderActions = enabledConsentLogging && isLogsPage;
	const hasNonLogsActions = enabledConsentLogging && ! isLogsPage;
	const shouldRenderHeader =
		!! title || canShowHeaderActions || hasNonLogsActions;

	// Use the passed consentLogs instead of fetching

	// Cookie categories hook
	const { data: categories = [] } = useCookieCategories();

	// Details drawer hook
	const {
		isOpen: detailsDrawerOpen,
		setIsOpen: setDetailsDrawerOpen,
		entity: selectedLog,
		openForView,
	} = useDetailsDrawer();

	let content = false;

	if ( ! enabledConsentLogging && ! isLoadingSettings ) {
		content = (
			<LogsTableEmptyState
				title={ __( 'Consent Logging Disabled', 'surecookie' ) }
				description={ __(
					'Enable consent logging to view analytics data and recent consent logs.',
					'surecookie'
				) }
				actionLabel={ __( 'Enable Consent Logging', 'surecookie' ) }
				onActionClick={ () => navigate( '/settings/general' ) }
			/>
		);
	} else if ( isLoadingLogs || isLoadingSettings ) {
		content = (
			<LogsTableSkeleton
				count={ skeletonRowCount }
				showCheckbox={ isLogsPage }
				showPagination={ !! renderFooter }
			/>
		);
	} else if ( ! consentLogs?.length ) {
		content = (
			<LogsTableEmptyState
				icon={ LogsIcon }
				title={ __( 'Consent log is empty', 'surecookie' ) }
				description={ __(
					'Your consent logs will be displayed here once users interact with the banner',
					'surecookie'
				) }
			/>
		);
	} else if ( consentLogs?.length ) {
		content = (
			<Table
				checkboxSelection={ enableBulkActions }
				aria-label={ __( 'Consent logs', 'surecookie' ) }
			>
				<Table.Head
					selected={ selectedLogs.length > 0 }
					onChangeSelection={ ( checked ) => onSelectAll( checked ) }
					indeterminate={
						selectedLogs.length > 0 &&
						selectedLogs.length < consentLogs.length
					}
				>
					<Table.HeadCell>
						{ __( 'Date & Time', 'surecookie' ) }
					</Table.HeadCell>
					<Table.HeadCell>
						{ __( 'IP Address', 'surecookie' ) }
					</Table.HeadCell>
					<Table.HeadCell>
						{ __( 'Country', 'surecookie' ) }
					</Table.HeadCell>
					<Table.HeadCell>
						{ __( 'Status', 'surecookie' ) }
					</Table.HeadCell>
					{ showActions && (
						<Table.HeadCell className="text-center">
							{ __( 'Actions', 'surecookie' ) }
						</Table.HeadCell>
					) }
				</Table.Head>
				<Table.Body>
					{ consentLogs.map( ( log ) => (
						<Table.Row
							key={ log.id || log.timestamp }
							value={ log }
							selected={ selectedLogs.includes( log.id ) }
							onChangeSelection={ ( checked ) => {
								onSelectLog( checked, log.id );
							} }
							className="transition-colors duration-150 hover:bg-background-secondary cursor-pointer"
							onClick={ ( event ) => {
								// Prevent opening drawer if clicking on checkbox or checkbox-related elements
								const target = event.target;
								const isCheckbox =
									target.type === 'checkbox' ||
									target.closest( '[role="checkbox"]' ) ||
									target.closest( '.checkbox' ) ||
									target.closest(
										'input[type="checkbox"]'
									) ||
									target.tagName === 'INPUT';

								if ( ! isCheckbox ) {
									openForView( log );
								}
							} }
						>
							<Table.Cell>
								<Text
									as="span"
									size={ 14 }
									weight={ 400 }
									color="secondary"
								>
									{ formatDateTime( log.timestamp ) }
								</Text>
							</Table.Cell>
							<Table.Cell>
								<Text
									as="span"
									size={ 14 }
									weight={ 400 }
									color="secondary"
									className="font-mono"
								>
									{ maskIpForDisplay( log.ip_address ) }
								</Text>
							</Table.Cell>
							<Table.Cell>
								<Text
									as="span"
									size={ 14 }
									weight={ 400 }
									color="secondary"
								>
									{ log.country || 'Localhost' }
								</Text>
							</Table.Cell>
							<Table.Cell>
								<Badge
									className="w-fit"
									label={ getStatusDisplay( log.action ) }
									variant={ getStatusColor( log.action ) }
									size="sm"
								/>
							</Table.Cell>
							{ showActions && (
								<Table.Cell>
									<div className="flex justify-center gap-2">
										<Tooltip
											content={ __(
												'Download PDF',
												'surecookie'
											) }
										>
											<Button
												className="[&_svg]:size-3.5 text-icon-secondary"
												variant="ghost"
												size="xs"
												icon={
													<FileDownIcon size={ 14 } />
												}
												aria-label={ sprintf(
													/* translators: %s: consent log timestamp */
													__(
														'Download PDF for consent log from %s',
														'surecookie'
													),
													formatDateTime(
														log.timestamp
													)
												) }
												onClick={ async ( event ) => {
													event.stopPropagation();
													try {
														const response =
															await getConsentLogPdfPrerequisites(
																log.id
															);
														if (
															response &&
															response.logs &&
															response.logs
																.length > 0
														) {
															generateSessionConsentLogPdf(
																response.logs,
																response.session_id,
																categories
															);
														} else if (
															response &&
															response.log
														) {
															// Backward compatibility fallback.
															generateConsentLogPdf(
																response.log,
																categories
															);
														}
													} catch ( error ) {}
												} }
											/>
										</Tooltip>
										<Tooltip
											content={ __(
												'Delete',
												'surecookie'
											) }
										>
											<Button
												className="[&_svg]:size-3.5"
												variant="ghost"
												size="xs"
												icon={ <Trash2 size={ 14 } /> }
												aria-label={ sprintf(
													/* translators: %s: consent log timestamp */
													__(
														'Delete consent log from %s',
														'surecookie'
													),
													formatDateTime(
														log.timestamp
													)
												) }
												onClick={ ( event ) => {
													event.stopPropagation();
													if ( onDelete ) {
														onDelete( log );
													}
												} }
												destructive
											/>
										</Tooltip>
									</div>
								</Table.Cell>
							) }
						</Table.Row>
					) ) }
				</Table.Body>
				{ !! renderFooter && (
					<Table.Footer>
						{ typeof renderFooter === 'function'
							? renderFooter()
							: renderFooter }
					</Table.Footer>
				) }
			</Table>
		);
	}

	const renderSelectedActions = () => (
		<div className="flex items-center gap-3">
			<Text size={ 14 } weight={ 400 } color="tertiary">
				{ createInterpolateElement(
					__( '<span></span> Selected', 'surecookie' ),
					{
						span: <span>{ selectedLogs.length }</span>,
					}
				) }
			</Text>
			<Button
				size="sm"
				variant="outline"
				destructive
				onClick={ ( event ) => {
					event.stopPropagation();
					onBulkDelete();
				} }
				disabled={ bulkDeletePending }
				icon={ <Trash2 size={ 14 } /> }
			>
				{ bulkDeletePending
					? __( 'Deleting…', 'surecookie' )
					: __( 'Delete', 'surecookie' ) }
			</Button>
		</div>
	);

	return (
		<Container
			className="relative w-full h-fit border border-solid rounded-xl border-border-subtle p-4 shadow-sm bg-background-primary gap-3 overflow-clip"
			containerType="flex"
			direction="column"
		>
			{ shouldRenderHeader && (
				<Container.Item>
					<div
						className={ `flex justify-between gap-2 min-h-8 items-center` }
					>
						{ /* Left: Title */ }
						{ !! title && (
							<Text
								as="h6"
								weight={ 600 }
								size={ 16 }
								color="primary"
								className="whitespace-nowrap shrink-0"
							>
								{ title }
							</Text>
						) }

						{ /* Right: Context-dependent actions */ }
						<div
							className={ `flex ml-auto items-center justify-end` }
						>
							{ canShowHeaderActions &&
								hasSelectedLogs &&
								renderSelectedActions() }

							{ /* Logs page with no selection: inline filters + search bar */ }
							{ canShowHeaderActions && ! hasSelectedLogs && (
								<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 w-full">
									<div className="w-full">
										<Select
											value={ filters.action }
											onChange={ onActionChange }
											size="sm"
										>
											<Select.Button
												placeholder={ __(
													'All Actions',
													'surecookie'
												) }
												className="w-full"
												render={ ( value ) => {
													if ( ! value ) {
														return __(
															'All Actions',
															'surecookie'
														);
													}
													return (
														actionLabels[ value ] ||
														value
													);
												} }
											/>
											<Select.Options>
												{ actionOptions.map(
													( option ) => (
														<Select.Option
															key={ option }
															value={ option }
														>
															{ option
																? actionLabels[
																	option
																  ]
																: __(
																	'All Actions',
																	'surecookie'
																  ) }
														</Select.Option>
													)
												) }
											</Select.Options>
										</Select>
									</div>
									<div className="w-full">
										<Select
											value={ filters.country }
											onChange={ onCountryChange }
											size="sm"
											disabled={ countriesLoading }
										>
											<Select.Button
												placeholder={ __(
													'All Countries',
													'surecookie'
												) }
												className="w-full"
												render={ ( value ) =>
													value ||
													__(
														'All Countries',
														'surecookie'
													)
												}
											/>
											<Select.Options>
												<Select.Option value="">
													{ __(
														'All Countries',
														'surecookie'
													) }
												</Select.Option>
												{ countries.map(
													( country ) => (
														<Select.Option
															key={ country }
															value={ country }
														>
															{ country }
														</Select.Option>
													)
												) }
											</Select.Options>
										</Select>
									</div>
									<div className="flex items-center gap-2 w-full">
										<Input
											type="text"
											placeholder={ __(
												'IP address or Session ID…',
												'surecookie'
											) }
											value={ searchInput }
											onChange={ onSearchChange }
											prefix={ <Search size={ 16 } /> }
											size="sm"
											className="w-full min-w-52"
										/>
										{ hasActiveFilters && (
											<Tooltip
												content={ __(
													'Clear Filters',
													'surecookie'
												) }
											>
												<Button
													variant="ghost"
													size="xs"
													aria-label={ __(
														'Clear Filters',
														'surecookie'
													) }
													onClick={ onClearFilters }
													icon={ <X size={ 16 } /> }
													className="shrink-0"
												/>
											</Tooltip>
										) }
									</div>
								</div>
							) }

							{ /* Non-logs page with selection: bulk delete */ }
							{ hasNonLogsActions &&
								hasSelectedLogs &&
								renderSelectedActions() }

							{ /* Non-logs page with no selection: view all */ }
							{ hasNonLogsActions && ! hasSelectedLogs && (
								<Button
									size="xs"
									variant="ghost"
									onClick={ ( event ) => {
										event.stopPropagation();
										navigate( '/analytics/logs' );
									} }
									icon={ <ArrowUpRightIcon /> }
									iconPosition="right"
									className="min-w-fit"
								>
									{ __( 'View All Logs', 'surecookie' ) }
								</Button>
							) }
						</div>
					</div>
				</Container.Item>
			) }

			<Container.Item>{ content }</Container.Item>

			<ConsentLogDetailsDrawer
				isOpen={ detailsDrawerOpen }
				setIsOpen={ setDetailsDrawerOpen }
				log={ selectedLog }
			/>
		</Container>
	);
};

export default LogsTable;
