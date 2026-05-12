import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Switch, Input, Text, Select } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import ActionCard from '@/components/ActionCard';
import { PageContentWrapper } from '@/admin/components';
import { LOG_RETENTION_OPTIONS } from '@/shared/utils/constants';
import { Notice, getSureCookieLink, USAGE_DATA_LINK } from '@/shared';
import CookieSettingsSkeleton from './CookieSettingsSkeleton';

const CookieSettings = () => {
	const { getCurrentValue, updateSetting, isLoading, isError } =
		useSettings();
	const [ durationError, setDurationError ] = useState( '' );

	const handleConsentLoggingToggle = ( checked ) => {
		updateSetting( 'consent_logging_enabled', checked );
	};

	const handleTopLevelMenuToggle = ( checked ) => {
		updateSetting( 'top_level_menu_enabled', checked );
	};

	const handleConsentDurationChange = ( value ) => {
		const numValue = parseInt( value, 10 );
		if ( isNaN( numValue ) || numValue < 1 || numValue > 365 ) {
			setDurationError(
				__(
					'Please enter a value between 1 and 365 days.',
					'surecookie'
				)
			);
			return;
		}
		setDurationError( '' );
		updateSetting( 'consent_duration_days', numValue );
	};

	const handleLogRetentionChange = ( value ) => {
		updateSetting( 'consent_log_retention', value );
	};

	return (
		<PageContentWrapper
			pageTitle={ __( 'General Settings', 'surecookie' ) }
			pageDescription={ __(
				'Manage cookie and consent preferences for your website',
				'surecookie'
			) }
		>
			{ isLoading ? (
				<CookieSettingsSkeleton />
			) : isError ? (
				<Notice
					color="error"
					showIcon
					title={ __( 'Failed to load settings', 'surecookie' ) }
					message={ __(
						'An error occurred while loading settings. Please refresh the page to try again.',
						'surecookie'
					) }
				/>
			) : (
				<>
					<div className="space-y-1.5">
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							htmlFor="duration"
						>
							{ __( 'Consent Duration (in days)', 'surecookie' ) }
						</Text>
						<Input
							id="duration"
							type="number"
							min="1"
							max="365"
							size="md"
							value={
								getCurrentValue( 'consent_duration_days' ) ||
								365
							}
							onChange={ ( val ) =>
								handleConsentDurationChange( val )
							}
							className="w-full"
							aria-invalid={ !! durationError }
							aria-describedby={
								durationError
									? 'duration-error'
									: 'duration-help'
							}
						/>
						<Text
							id="duration-help"
							as="p"
							size={ 14 }
							color="help"
						>
							{ __(
								'How long user consent remains valid before requiring renewal (1–365 days).',
								'surecookie'
							) }
						</Text>
						{ durationError && (
							<Text
								id="duration-error"
								role="alert"
								as="p"
								size={ 14 }
								className="text-red-500"
							>
								{ durationError }
							</Text>
						) }
					</div>

					<div className="flex items-center justify-between">
						<Switch
							aria-label={ __(
								'Enable Consent Logging Switch',
								'surecookie'
							) }
							id="consent-logging-switch"
							label={ {
								description: __(
									'Store consent records in database for compliance reporting and analytics.',
									'surecookie'
								),
								heading: __(
									'Enable Consent Logging',
									'surecookie'
								),
							} }
							onChange={ handleConsentLoggingToggle }
							size="sm"
							value={
								getCurrentValue( 'consent_logging_enabled' ) ??
								false
							}
						/>
					</div>

					{ getCurrentValue( 'consent_logging_enabled' ) && (
						<div className="space-y-1.5">
							<Text
								as="label"
								size={ 14 }
								weight={ 500 }
								color="primary"
								htmlFor="log-retention"
							>
								{ __( 'Clear Logs After', 'surecookie' ) }
							</Text>
							<Select
								value={
									getCurrentValue(
										'consent_log_retention'
									) || 'never'
								}
								onChange={ handleLogRetentionChange }
								size="md"
							>
								<Select.Button
									id="log-retention"
									placeholder={ __(
										'Select retention period',
										'surecookie'
									) }
									render={ ( value ) =>
										LOG_RETENTION_OPTIONS.find(
											( option ) => option.value === value
										)?.label ?? __( 'Never', 'surecookie' )
									}
								/>
								<Select.Options>
									{ LOG_RETENTION_OPTIONS.map( ( option ) => (
										<Select.Option
											key={ option.value }
											value={ option.value }
										>
											{ option.label }
										</Select.Option>
									) ) }
								</Select.Options>
							</Select>
							<Text as="p" size={ 14 } color="help">
								{ __(
									'Automatically delete consent logs older than the selected period.',
									'surecookie'
								) }
							</Text>
						</div>
					) }

					<div className="flex items-center justify-between">
						<Switch
							aria-label={ __(
								'SureCookie admin menu location toggle',
								'surecookie'
							) }
							id="top-level-menu-switch"
							label={ {
								heading:
									'SureCookie ' +
									__( 'Admin Menu', 'surecookie' ),
								description:
									__( 'Toggle to show', 'surecookie' ) +
									' SureCookie ' +
									__(
										'in the main menu or under Settings →',
										'surecookie'
									) +
									' SureCookie.',
							} }
							onChange={ handleTopLevelMenuToggle }
							size="sm"
							value={
								getCurrentValue( 'top_level_menu_enabled' ) ??
								true
							}
						/>
					</div>

					<div className="flex items-center justify-between">
						<Switch
							aria-label={ __(
								'Hide SureCookie branding toggle',
								'surecookie'
							) }
							id="remove-branding-switch"
							label={ {
								heading: __(
									'Hide SureCookie Branding',
									'surecookie'
								),
								description: window?.surecookieAdminData
									?.is_pro_active ? (
										__(
											'Remove the "Powered by SureCookie" text from the consent banner and preferences modal.',
											'surecookie'
										)
									) : (
										<span>
											<a
												href={ getSureCookieLink(
													'pricing_hide_branding_settings',
													'pricing/'
												) }
												target="_blank"
												rel="noopener noreferrer"
												className="!text-link-primary hover:!text-link-primary-hover hover:underline [box-shadow:none]"
											>
												{ __(
													'Upgrade to Pro',
													'surecookie'
												) }
											</a>{ ' ' }
											{ __(
												'to remove the "Powered by SureCookie" text from the consent banner and preferences modal.',
												'surecookie'
											) }
										</span>
									),
							} }
							onChange={
								window?.surecookieAdminData?.is_pro_active
									? ( checked ) =>
										updateSetting(
											'remove_branding',
											checked
										)
									: undefined
							}
							size="sm"
							value={
								window?.surecookieAdminData?.is_pro_active
									? getCurrentValue( 'remove_branding' ) ??
									  false
									: false
							}
							disabled={
								! window?.surecookieAdminData?.is_pro_active
							}
						/>
					</div>

					<div className="flex items-center justify-between">
						<Switch
							aria-label={ __(
								'Delete data on uninstall toggle',
								'surecookie'
							) }
							id="delete-data-on-uninstall-switch"
							label={ {
								heading: __(
									'Delete Data on Uninstall',
									'surecookie'
								),
								description: __(
									'When enabled, all plugin data including consent logs, settings, and scan results will be permanently deleted when you uninstall SureCookie. Leave disabled to preserve data for compliance records or future reinstallation.',
									'surecookie'
								),
							} }
							onChange={ ( checked ) =>
								updateSetting(
									'delete_data_on_uninstall',
									checked
								)
							}
							size="sm"
							value={
								getCurrentValue( 'delete_data_on_uninstall' ) ??
								false
							}
						/>
					</div>

					<div className="flex items-center justify-between">
						<Switch
							aria-label={ __(
								'Contribute to SureCookie toggle',
								'surecookie'
							) }
							id="usage-optin-switch"
							label={ {
								heading: __(
									'Contribute to SureCookie',
									'surecookie'
								),
								description: (
									<span>
										<span>
											{ __(
												'Help shape the future of SureCookie. Share how you use the plugin so we can build features that matter, fix issues faster, and make smarter decisions.',
												'surecookie'
											) }
										</span>{ ' ' }
										<a
											href={ USAGE_DATA_LINK }
											target="_blank"
											rel="noopener noreferrer"
											className="!text-link-primary hover:!text-link-primary-hover hover:underline [box-shadow:none]"
										>
											{ __( 'Learn More', 'surecookie' ) }
										</a>
									</span>
								),
							} }
							onChange={ ( checked ) =>
								updateSetting(
									'surecookie_usage_optin',
									checked
								)
							}
							size="sm"
							value={
								getCurrentValue( 'surecookie_usage_optin' ) ??
								false
							}
						/>
					</div>

					{ getCurrentValue( 'delete_data_on_uninstall' ) && (
						<Notice
							color="warning"
							showIcon
							title={ __( 'Compliance Notice', 'surecookie' ) }
							message={ __(
								'Consent logs may be required to demonstrate proof of consent under GDPR Article 7(1). Consider exporting consent records before uninstalling.',
								'surecookie'
							) }
						/>
					) }

					<ActionCard />
				</>
			) }
		</PageContentWrapper>
	);
};

export default CookieSettings;
