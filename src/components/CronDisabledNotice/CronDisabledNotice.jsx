import { Notice } from '@/shared';
import { __ } from '@wordpress/i18n';

const globalVar =
	window?.surecookieAdminData || window?.surecookieOnboardingData;

const CronDisabledNotice = () => {
	// Server-level cron (Plesk, cPanel, etc.) replacing WP-Cron is valid — don't warn.
	if ( globalVar?.isCronAvailable ) {
		return null;
	}

	return (
		<Notice
			color="warning"
			showIcon
			title={ __( 'WordPress Cron is Disabled', 'surecookie' ) }
			message={ __(
				'The WordPress cron system is not working on your site. Cookie scanning may not work as expected. Please enable WP-Cron or set up a server cron job to ensure proper functionality.',
				'surecookie'
			) }
		/>
	);
};

export default CronDisabledNotice;
