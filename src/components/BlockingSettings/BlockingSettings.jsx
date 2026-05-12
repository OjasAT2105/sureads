import { __ } from '@wordpress/i18n';
import { Switch } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import { PageContentWrapper } from '@/admin/components';
import { createInterpolateElement } from '@wordpress/element';
import ActionCard from '@/components/ActionCard';
import { Notice, getSureCookieLink } from '@/shared';
import BlockingSettingsSkeleton from './BlockingSettingsSkeleton';
import DetectedResources from './DetectedResources';

const BlockingSettings = () => {
	const { getCurrentValue, updateSetting, isLoading, isError } =
		useSettings();

	const handleBlockingToggle = ( checked ) => {
		updateSetting( 'blocking_enabled', checked );
	};

	const blockingEnabled = getCurrentValue( 'blocking_enabled' ) ?? false;

	return (
		<PageContentWrapper
			pageTitle={ __( 'Resource Blocking', 'surecookie' ) }
			pageDescription={ __(
				'Block non-essential resources until user consent is given',
				'surecookie'
			) }
		>
			{ isLoading ? (
				<BlockingSettingsSkeleton />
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
					<div className="flex items-center justify-between">
						<Switch
							aria-label={ __(
								'Enable Script and Content Blocking Switch',
								'surecookie'
							) }
							id="blocking-switch"
							label={ {
								heading: __(
									'Enable Script and Content Blocking',
									'surecookie'
								),
								description: (
									<div className="text-text-tertiary">
										{ createInterpolateElement(
											__(
												'Prevent non-essential scripts and embedded content from loading until user consent is given. Supported services are listed <a>here</a>.',
												'surecookie'
											),
											{
												a: (
													<a
														className="!text-link-primary hover:!text-link-primary-hover hover:underline inline-block [box-shadow:none]"
														href={ getSureCookieLink(
															'resource_blocking_docs',
															'docs/resource-blocking/'
														) }
														target="_blank"
														rel="noopener noreferrer"
													>
														{ __(
															'here',
															'surecookie'
														) }
													</a>
												),
											}
										) }
									</div>
								),
							} }
							onChange={ handleBlockingToggle }
							size="sm"
							value={ blockingEnabled }
						/>
					</div>

					<ActionCard />

					{ blockingEnabled && <DetectedResources /> }
				</>
			) }
		</PageContentWrapper>
	);
};

export default BlockingSettings;
