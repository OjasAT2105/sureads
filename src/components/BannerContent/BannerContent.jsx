import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Text, TextArea, Switch, Input, Tabs } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import ActionCard from '@/components/ActionCard';
import { PageContentWrapper } from '@/admin/components';
import { Notice, isAcceptAllVisible } from '@/shared';
import BannerContentSkeleton from './BannerContentSkeleton';

const BannerContent = () => {
	const { getCurrentValue, updateSetting, isLoading, isError } =
		useSettings();
	const [ descriptionError, setDescriptionError ] = useState( '' );
	const [ modalDescriptionError, setModalDescriptionError ] = useState( '' );
	const [ activeTab, setActiveTab ] = useState( 'consent-banner' );

	const defaults = window?.surecookieAdminData?.defaults ?? {};
	const defaultGDPRMessage = defaults.message_description ?? '';
	const defaultModalHeading = defaults.preferences_modal_heading ?? '';
	const defaultModalDescription =
		defaults.preferences_modal_description ?? '';

	const MAX_HEADING_LENGTH = 100;
	const MAX_DESCRIPTION_LENGTH = 1000;

	const handleHeadingChange = ( value ) => {
		updateSetting( 'message_heading', value );
	};

	const handleDescriptionChange = ( value ) => {
		if ( descriptionError ) {
			setDescriptionError( '' );
		}
		updateSetting( 'message_description', value );
	};

	const handleModalHeadingChange = ( value ) => {
		updateSetting( 'preferences_modal_heading', value );
	};

	const handleModalDescriptionChange = ( value ) => {
		if ( modalDescriptionError ) {
			setModalDescriptionError( '' );
		}
		updateSetting( 'preferences_modal_description', value );
	};

	const validateSettings = () => {
		const message = getCurrentValue( 'message_description' ) ?? '';
		if ( ! message.trim() ) {
			setDescriptionError(
				__( 'Banner message cannot be empty.', 'surecookie' )
			);
			setActiveTab( 'consent-banner' );
			return false;
		}

		const modalDescription =
			getCurrentValue( 'preferences_modal_description' ) ?? '';
		if ( ! modalDescription.trim() ) {
			setModalDescriptionError(
				__(
					'Preference modal description cannot be empty.',
					'surecookie'
				)
			);
			setActiveTab( 'preference-modal' );
			return false;
		}
		return true;
	};

	const handleBannerToggle = ( checked ) => {
		updateSetting( 'banner_enabled', checked );
		if ( ! checked ) {
			updateSetting( 'blocking_enabled', false );
		}
	};

	const handleAcceptAllToggle = ( checked ) => {
		updateSetting( 'accept_all_enabled', checked );
	};

	return (
		<PageContentWrapper
			pageTitle={ __( 'Banner Content', 'surecookie' ) }
			pageDescription={ __(
				'Configure the text content that appears in your cookie consent banner and preference modal',
				'surecookie'
			) }
		>
			{ isLoading ? (
				<BannerContentSkeleton />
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
								'Enable Cookie Banner Switch',
								'surecookie'
							) }
							id="cookie-banner-switch"
							label={ {
								description: __(
									'Show cookie consent banner to comply with privacy regulations.',
									'surecookie'
								),
								heading: __(
									'Enable Cookie Banner',
									'surecookie'
								),
							} }
							onChange={ handleBannerToggle }
							size="sm"
							value={
								getCurrentValue( 'banner_enabled' ) || false
							}
						/>
					</div>

					{ getCurrentValue( 'banner_enabled' ) && (
						<div className="space-y-4">
							<Tabs.Group
								className="w-full"
								size="sm"
								variant="rounded"
								activeItem={ activeTab }
								onChange={ ( { value: { slug } } ) => {
									setActiveTab( slug );
								} }
							>
								<Tabs.Tab
									slug="consent-banner"
									text={ __(
										'Consent Banner',
										'surecookie'
									) }
									className="whitespace-nowrap"
								/>
								<Tabs.Tab
									slug="preference-modal"
									text={ __(
										'Preference Modal',
										'surecookie'
									) }
									className="whitespace-nowrap"
								/>
							</Tabs.Group>

							{ activeTab === 'consent-banner' && (
								<div className="space-y-4">
									<div className="space-y-1.5">
										<Input
											className="w-full"
											size="md"
											id="message-heading"
											label={ __(
												'Banner Heading',
												'surecookie'
											) }
											maxLength={ MAX_HEADING_LENGTH }
											value={
												getCurrentValue(
													'message_heading'
												) || ''
											}
											onChange={ handleHeadingChange }
											placeholder={ __(
												'Cookie Notice (optional)',
												'surecookie'
											) }
										/>
									</div>

									<div className="space-y-1.5">
										<Text
											className="block"
											as="label"
											size={ 14 }
											weight={ 500 }
											color="primary"
											htmlFor="message-description"
										>
											{ __(
												'Banner Message',
												'surecookie'
											) }
										</Text>
										<TextArea
											className="w-full"
											size="md"
											id="message-description"
											maxLength={ MAX_DESCRIPTION_LENGTH }
											value={
												getCurrentValue(
													'message_description'
												) ?? defaultGDPRMessage
											}
											onChange={ handleDescriptionChange }
											error={ !! descriptionError }
											rows={ 4 }
										/>
										{ descriptionError ? (
											<Text
												role="alert"
												size={ 14 }
												weight={ 400 }
												color="error"
											>
												{ descriptionError }
											</Text>
										) : (
											<Text
												className="block"
												as="p"
												size={ 14 }
												color="help"
											>
												{ __(
													'A default message is provided. You can customize it as needed.',
													'surecookie'
												) }
											</Text>
										) }
									</div>

									<div className="flex items-center justify-between">
										<Switch
											aria-label={ __(
												'Enable Accept All Button',
												'surecookie'
											) }
											id="enable-accept-all"
											label={ {
												description: __(
													'Show the "Accept All" button on the consent banner. When off, the button is removed from the banner and from the Button Order list.',
													'surecookie'
												),
												heading: __(
													'Enable Accept All Button',
													'surecookie'
												),
											} }
											onChange={ handleAcceptAllToggle }
											size="sm"
											value={ isAcceptAllVisible( {
												accept_all_enabled:
													getCurrentValue(
														'accept_all_enabled'
													),
											} ) }
										/>
									</div>
								</div>
							) }

							{ activeTab === 'preference-modal' && (
								<div className="space-y-4">
									<div className="space-y-1.5">
										<Input
											className="w-full"
											size="md"
											label={ __(
												'Preference Modal Title',
												'surecookie'
											) }
											id="preferences-modal-heading"
											maxLength={ MAX_HEADING_LENGTH }
											value={
												getCurrentValue(
													'preferences_modal_heading'
												) || defaultModalHeading
											}
											onChange={
												handleModalHeadingChange
											}
											placeholder={ defaultModalHeading }
										/>
									</div>

									<div className="space-y-1.5">
										<Text
											className="block"
											as="label"
											size={ 14 }
											weight={ 500 }
											color="primary"
											htmlFor="preferences-modal-description"
										>
											{ __(
												'Preference Modal Description',
												'surecookie'
											) }
										</Text>
										<TextArea
											className="w-full"
											size="md"
											id="preferences-modal-description"
											maxLength={ MAX_DESCRIPTION_LENGTH }
											value={
												getCurrentValue(
													'preferences_modal_description'
												) ?? defaultModalDescription
											}
											onChange={
												handleModalDescriptionChange
											}
											error={ !! modalDescriptionError }
											rows={ 4 }
										/>
										{ modalDescriptionError ? (
											<Text
												role="alert"
												size={ 14 }
												weight={ 400 }
												color="error"
											>
												{ modalDescriptionError }
											</Text>
										) : (
											<Text
												className="block"
												as="p"
												size={ 14 }
												color="help"
											>
												{ __(
													'Shown at the top of the preference modal. Use {cookie_policy_link} anywhere in the text to position the Cookie Policy link inline.',
													'surecookie'
												) }
											</Text>
										) }
									</div>
								</div>
							) }
						</div>
					) }

					<ActionCard validateSettings={ validateSettings } />
				</>
			) }
		</PageContentWrapper>
	);
};

export default BannerContent;
