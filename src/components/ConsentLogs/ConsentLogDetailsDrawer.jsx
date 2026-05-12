import { __ } from '@wordpress/i18n';
import { Drawer, Text, Badge } from '@bsf/force-ui';
import {
	formatDateTime,
	getCategoryStatus,
	maskIpForDisplay,
} from '@/shared/utils/helpers';
import { useCookieCategories } from '@/admin/query/hooks';

const TIMING = {
	DRAWER_ANIMATION_DURATION: 150,
};

/**
 * Details drawer for viewing consent log information.
 * Shows log details in a read-only format.
 *
 * @param {Object}   props           - Component props.
 * @param {boolean}  props.isOpen    - Whether the drawer is open.
 * @param {Function} props.setIsOpen - Function to set drawer open state.
 * @param {Object}   props.log       - The consent log to display.
 * @return {JSX.Element} The details drawer component.
 */
const ConsentLogDetailsDrawer = ( { isOpen, setIsOpen, log } ) => {
	// Get categories for mapping IDs to names
	const { data: categories = [] } = useCookieCategories();

	if ( ! log ) {
		return null;
	}

	// Parse preferences to get category statuses
	let preferences = {};
	try {
		preferences = JSON.parse( log.preferences || '{}' );
	} catch ( error ) {
		preferences = {};
	}

	return (
		<Drawer
			design="simple"
			exitOnEsc
			position="right"
			scrollLock
			setOpen={ setIsOpen }
			open={ isOpen }
			transitionDuration={ TIMING.DRAWER_ANIMATION_DURATION / 1000 }
			className="z-999999"
		>
			<Drawer.Panel className="overflow-y-auto max-h-full">
				<Drawer.Header className="border-b border-border-subtle">
					<div className="flex items-center justify-between">
						<Drawer.Title>
							{ __( 'Consent Details', 'surecookie' ) }
						</Drawer.Title>
						<Drawer.CloseButton />
					</div>
				</Drawer.Header>

				<Drawer.Body className="overflow-x-hidden py-6 px-5 space-y-6 flex-none">
					{ /* Basic Information */ }
					<div className="space-y-1">
						<div className="flex items-center justify-between">
							<Text
								as="span"
								size={ 14 }
								weight={ 600 }
								color="primary"
								className="font-mono"
							>
								{ maskIpForDisplay( log.ip_address ) }
							</Text>
							<Text
								as="span"
								size={ 12 }
								weight={ 400 }
								color="tertiary"
							>
								{ formatDateTime( log.timestamp, {
									includeTimezone: true,
								} ) }
							</Text>
						</div>
						<Text
							as="span"
							size={ 14 }
							weight={ 400 }
							color="secondary"
						>
							{ log.country || __( 'Unknown', 'surecookie' ) }
						</Text>
					</div>

					{ /* Divider */ }
					<hr className="border-border-subtle" />

					{ /* Category Status List */ }
					<div>
						{ Object.keys( preferences ).length > 0 ? (
							<div>
								{ Object.entries( preferences ).map(
									( [ categoryId, status ] ) => {
										// Find category name by ID
										const category = categories.find(
											( cat ) => cat.id === categoryId
										);
										const categoryName =
											category?.name ||
											categoryId
												.replace( /_/g, ' ' )
												.replace( /\b\w/g, ( l ) =>
													l.toUpperCase()
												);
										const statusDisplay =
											getCategoryStatus( status );

										return (
											<div
												key={ categoryId }
												className="flex items-center justify-between gap-1.5 py-2"
											>
												<Text
													as="span"
													size={ 14 }
													color="primary"
													className="capitalize"
												>
													{ categoryName }
												</Text>
												<Badge
													label={
														statusDisplay.statusText
													}
													variant={
														statusDisplay.color
													}
													size="sm"
												/>
											</div>
										);
									}
								) }
							</div>
						) : (
							<Text
								as="p"
								size={ 14 }
								color="secondary"
								className="italic"
							>
								{ __( 'No data available.', 'surecookie' ) }
							</Text>
						) }
					</div>
				</Drawer.Body>
			</Drawer.Panel>
			<Drawer.Backdrop />
		</Drawer>
	);
};

export default ConsentLogDetailsDrawer;
