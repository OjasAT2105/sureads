import { useSettings } from '@/admin/context';
import { useConsentLogs } from '@/admin/query';
import LogsTable from '@/components/ConsentLogs/LogsTable';
import { __ } from '@wordpress/i18n';

const RecentConsentLogsSummary = () => {
	const { isLoading: settingsLoading, getCurrentValue } = useSettings();
	const consentLoggingEnabled = !! getCurrentValue(
		'consent_logging_enabled'
	);

	const { data, isLoading } = useConsentLogs( {
		page: 1,
		perPage: 5,
		enabled: ! settingsLoading && consentLoggingEnabled,
	} );

	return (
		<LogsTable
			consentLogs={ data?.logs || [] }
			title={ __( 'Recent Consent Logs', 'surecookie' ) }
			isLoadingLogs={ isLoading }
			enabledConsentLogging={ consentLoggingEnabled }
			isLoadingSettings={ settingsLoading }
		/>
	);
};

export default RecentConsentLogsSummary;
