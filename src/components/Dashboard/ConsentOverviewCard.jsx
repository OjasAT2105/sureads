import { __ } from '@wordpress/i18n';
import { useNavigate } from 'react-router-dom';
import { Container, Button, Badge, Text } from '@bsf/force-ui';
import {
	CheckIcon,
	InfoIcon,
	LaptopMinimalCheck,
	ScrollText,
} from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';
import { useConsentLogs } from '@/admin/query/hooks';
import ConsentOverviewSkeleton from './ConsentOverviewSkeleton';
import LogsPieChart from '@/components/ConsentLogs/LogsPieChart';

const DisableEmptyState = ( { onEnable } ) => (
	<Container direction="column" className="h-full gap-1 justify-between">
		{ /* Header Row */ }
		<div className="flex items-start justify-between p-1">
			<div className="flex items-center gap-2">
				<ScrollText className="w-5 h-5 text-icon-primary" />
			</div>
			<Badge
				label={ __( 'Disabled', 'surecookie' ) }
				variant="red"
				size="sm"
				icon={ <InfoIcon className="w-4 h-4" /> }
			/>
		</div>

		<div className="p-1 space-y-1">
			{ /* Title */ }
			<Text size={ 14 } weight={ 600 }>
				{ __( 'Consent Logging', 'surecookie' ) }
			</Text>
			{ /* Description */ }
			<div className="flex-1">
				<Text color="tertiary" size={ 14 } weight={ 400 }>
					{ __(
						'Enable consent logging to view consent analytics',
						'surecookie'
					) }
				</Text>
			</div>
		</div>

		{ /* Enable Button */ }
		<div className="p-1">
			<Button
				size="sm"
				variant="primary"
				className="w-fit"
				onClick={ onEnable }
			>
				{ __( 'Enable', 'surecookie' ) }
			</Button>
		</div>
	</Container>
);

const ConsentOverviewCard = () => {
	const navigate = useNavigate();
	const { getCurrentValue, isLoading: settingsLoading } = useSettings();
	const bannerEnabled = getCurrentValue( 'banner_enabled' ) || false;
	const consentLoggingEnabled = !! getCurrentValue(
		'consent_logging_enabled'
	);

	// Use TanStack Query hook for consent logs data - only run when settings are loaded
	const { data, isLoading } = useConsentLogs( {
		page: 1,
		perPage: 5,
		enabled: ! settingsLoading && consentLoggingEnabled,
	} );

	// Extract chart data and total from hook response
	const consentData = consentLoggingEnabled ? data?.chartData || [] : [];
	const totalConsents = consentLoggingEnabled ? data?.total || 0 : 0;

	const handleClickConfigure = () => {
		navigate( '/banner' );
	};

	if ( settingsLoading || ( consentLoggingEnabled && isLoading ) ) {
		return <ConsentOverviewSkeleton />;
	}

	return (
		<Container
			className="w-full bg-background-primary rounded-xl border border-border-subtle border-solid p-4 shadow-sm gap-4"
			containerType="flex"
			direction="column"
		>
			{ /* Header */ }
			<Container className="p-1" align="center" justify="between">
				<Text as="h5" size={ 16 } weight={ 600 }>
					{ __( 'Overview', 'surecookie' ) }
				</Text>
			</Container>

			{ /* Content - Two Equal Cards */ }
			<Container
				containerType="grid"
				cols={ { sm: 1, lg: 2 } }
				className="w-full gap-1 auto-rows-auto relative p-1 before:content-[''] before:block before:w-full before:h-full before:absolute before:top-0 before:left-0 before:bg-background-secondary before:rounded-lg"
			>
				{ /* LEFT CARD: Pie Chart + Legend */ }
				<Container.Item className="relative w-full h-full">
					<div className="bg-background-primary rounded-md p-4 shadow-sm w-full h-full">
						{ consentLoggingEnabled ? (
							<LogsPieChart
								data={ consentData }
								total={ totalConsents }
							/>
						) : (
							<DisableEmptyState
								onEnable={ () =>
									navigate( '/settings/general' )
								}
							/>
						) }
					</div>
				</Container.Item>

				{ /* RIGHT CARD: Cookie Banner Status */ }
				<Container.Item className="relative w-full h-full">
					<div className="bg-background-primary rounded-md p-3 shadow-sm w-full h-full">
						<Container
							direction="column"
							className="h-full gap-1 justify-between"
						>
							{ /* Header Row */ }
							<div className="flex items-start justify-between p-1">
								<div className="flex items-center gap-2">
									<LaptopMinimalCheck className="w-5 h-5 text-icon-primary" />
								</div>
								<Badge
									label={
										bannerEnabled
											? __( 'Active', 'surecookie' )
											: __( 'Inactive', 'surecookie' )
									}
									variant={ bannerEnabled ? 'green' : 'red' }
									size="sm"
									icon={
										bannerEnabled ? (
											<CheckIcon className="w-4 h-4" />
										) : (
											<InfoIcon className="w-4 h-4" />
										)
									}
								/>
							</div>

							<div className="p-1 space-y-1">
								{ /* Title */ }
								<Text size={ 14 } weight={ 600 }>
									{ __( 'Cookie Banner', 'surecookie' ) }
								</Text>
								{ /* Description */ }
								<div className="flex-1">
									<Text
										color="tertiary"
										size={ 14 }
										weight={ 400 }
									>
										{ bannerEnabled
											? __(
												'Your website is compliant with cookie consent regulations',
												'surecookie'
											  )
											: __(
												'Your website is not compliant with cookie consent regulations',
												'surecookie'
											  ) }
									</Text>
								</div>
							</div>

							{ /* Configure Button */ }
							<div className="p-1">
								<Button
									size="sm"
									variant="primary"
									className="w-fit"
									onClick={ handleClickConfigure }
								>
									{ __( 'Configure', 'surecookie' ) }
								</Button>
							</div>
						</Container>
					</div>
				</Container.Item>
			</Container>
		</Container>
	);
};

export default ConsentOverviewCard;
