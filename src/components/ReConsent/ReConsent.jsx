import { __ } from '@wordpress/i18n';
import { useState, useMemo } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import { Input, Select, Switch, Tabs, Text, toast } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import { PageContentWrapper } from '@/admin/components';
import ActionCard from '@/components/ActionCard';
import { Copy } from 'lucide-react';
import { Notice, getSureCookieLink } from '@/shared';
import {
	RECONSENT_SHORTCODE as SHORTCODE,
	TAB_MENU,
	TAB_SHORTCODE,
	TAB_FLOATING_WIDGET,
} from '@/shared/utils/constants';
import ReConsentSkeleton from './ReConsentSkeleton';

const ReConsent = () => {
	const { getCurrentValue, updateSetting, isLoaded, isError } = useSettings();
	const [ activeTab, setActiveTab ] = useState( TAB_MENU );
	const [ copied, setCopied ] = useState( false );

	const isProActive = Boolean( window.surecookieAdminData?.is_pro_active );

	const navMenus = window.surecookieAdminData?.navMenus || [];

	const bannerEnabled = getCurrentValue( 'banner_enabled' ) !== false;
	const floatingWidgetEnabled =
		getCurrentValue( 'floating_widget_enabled' ) === true;

	const buttonLabel =
		getCurrentValue( 'reconsent_button_label' ) ||
		__( 'Cookie Preferences', 'surecookie' );
	const selectedMenuId = getCurrentValue( 'reconsent_menu_id' ) || '';

	const menuOptions = [
		{ value: '', label: __( 'Select', 'surecookie' ) },
		...navMenus.map( ( menu ) => ( {
			value: String( menu.id ),
			label: menu.name,
		} ) ),
	];

	const floatingWidgetTabContent = useMemo(
		() =>
			applyFilters( 'surecookie.reconsentFloatingWidgetTab', null, {
				getCurrentValue,
				updateSetting,
			} ),
		// eslint-disable-next-line react-hooks/exhaustive-deps -- filter result depends on settings values.
		[ getCurrentValue, updateSetting ]
	);

	const handleCopyShortcode = async () => {
		try {
			await navigator.clipboard.writeText( SHORTCODE );
			setCopied( true );
			toast.success( __( 'Shortcode Copied!', 'surecookie' ) );
			setTimeout( () => setCopied( false ), 2000 );
		} catch {
			toast.error(
				__(
					'Could not copy to clipboard. Please copy the shortcode manually.',
					'surecookie'
				)
			);
		}
	};

	const handleReConsentLabelChange = ( value ) => {
		updateSetting( 'reconsent_button_label', value );
	};

	const handleTabChange = ( { event, value: { slug } } ) => {
		event.preventDefault();
		event.stopPropagation();
		setActiveTab( slug );
	};

	return (
		<PageContentWrapper
			pageTitle={ __( 'Re-Consent', 'surecookie' ) }
			pageDescription={ __(
				'Configure how the "Cookie Preferences" button appears on your site, allowing users to update their consent at any time.',
				'surecookie'
			) }
		>
			{ ! isLoaded ? (
				<ReConsentSkeleton />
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
					{ /* Warning: no re-consent path configured */ }
					{ bannerEnabled &&
						! selectedMenuId &&
						! floatingWidgetEnabled && (
						<Notice
							color="warning"
							showIcon
							title={ __(
								'No re-consent method active',
								'surecookie'
							) }
							message={ __(
								"Visitors won't be able to update their cookie preferences unless you add a menu item or place the shortcode on a page. You can safely ignore this if the shortcode is already added.",
								'surecookie'
							) }
						/>
					) }

					{ /* Button Label Setting */ }
					<div className="space-y-2">
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							htmlFor="reconsent-label"
						>
							{ __( 'Button Label', 'surecookie' ) }
						</Text>

						<Input
							id="reconsent-label"
							value={ buttonLabel }
							onChange={ handleReConsentLabelChange }
							placeholder={ __(
								'Cookie Preferences',
								'surecookie'
							) }
							size="md"
						/>
						<Text as="p" size={ 13 } color="help">
							{ __(
								'The label shown on the Cookie Preferences link.',
								'surecookie'
							) }
						</Text>
					</div>

					{ /* Tabs */ }
					<div className="space-y-4">
						<Tabs.Group
							className="w-full"
							size="md"
							variant="rounded"
							activeItem={ activeTab }
							onChange={ handleTabChange }
						>
							<Tabs.Tab
								slug={ TAB_MENU }
								text={ __( 'Menu Level', 'surecookie' ) }
								className="text-sm"
							/>
							<Tabs.Tab
								slug={ TAB_SHORTCODE }
								text={ __( 'Shortcode', 'surecookie' ) }
								className="text-sm"
							/>
							<Tabs.Tab
								slug={ TAB_FLOATING_WIDGET }
								text={ __( 'Floating Widget', 'surecookie' ) }
								className="text-sm"
							/>
						</Tabs.Group>

						{ /* Menu Level Tab */ }
						{ activeTab === TAB_MENU && (
							<div className="space-y-4">
								<Text as="p" size={ 14 } color="secondary">
									{ __(
										'Select a WordPress menu to automatically add the Cookie Preferences link to it. When clicked, it opens the consent preferences modal directly.',
										'surecookie'
									) }
								</Text>
								<div className="space-y-2">
									{ navMenus.length === 0 ? (
										<Notice
											color={ 'warning' }
											showIcon
											className="mt-4"
											title={ __(
												'No WordPress menus found.',
												'surecookie'
											) }
											message={ __(
												'Create a menu in Appearance > Menus.',
												'surecookie'
											) }
										/>
									) : (
										<>
											<Text
												as="label"
												size={ 14 }
												weight={ 500 }
												color="primary"
												htmlFor="reconsent-menu"
											>
												{ __(
													'Select Menu',
													'surecookie'
												) }
											</Text>
											<Select
												id="reconsent-menu"
												value={ selectedMenuId }
												onChange={ ( val ) =>
													updateSetting(
														'reconsent_menu_id',
														val
													)
												}
												size="md"
											>
												<Select.Button
													placeholder={ __(
														'Select',
														'surecookie'
													) }
													render={ ( value ) => {
														const selected =
															menuOptions.find(
																( opt ) =>
																	opt.value ===
																	value
															);
														return (
															selected?.label ||
															__(
																'Select',
																'surecookie'
															)
														);
													} }
												/>
												<Select.Options>
													{ menuOptions.map(
														( option ) => (
															<Select.Option
																key={
																	option.value
																}
																value={
																	option.value
																}
															>
																{ option.label }
															</Select.Option>
														)
													) }
												</Select.Options>
											</Select>
										</>
									) }
								</div>
							</div>
						) }

						{ /* Shortcode Tab */ }
						{ activeTab === TAB_SHORTCODE && (
							<div className="space-y-4">
								<Text as="p" size={ 14 } color="secondary">
									{ __(
										'Use this shortcode to display the Cookie Preferences link anywhere on your site. When clicked, it opens the consent preferences modal directly.',
										'surecookie'
									) }
								</Text>
								<div className="flex items-center justify-between p-3 gap-2 ring-1 rounded-lg ring-alert-border-neutral bg-background-secondary">
									<div className="flex items-center gap-2 flex-1">
										<Text
											size={ 14 }
											lineHeight={ 20 }
											color="primary"
											weight={ 500 }
										>
											{ SHORTCODE }
										</Text>
									</div>
									<Copy
										className="w-5 h-5 text-text-primary cursor-pointer hover:opacity-70 transition-opacity flex-shrink-0"
										onClick={ handleCopyShortcode }
										aria-label={
											copied
												? __( 'Copied!', 'surecookie' )
												: __(
													'Copy shortcode',
													'surecookie'
												  )
										}
									/>
								</div>
							</div>
						) }

						{ /* Floating Widget Tab — content injected by Pro */ }
						{ activeTab === TAB_FLOATING_WIDGET && (
							<div className="space-y-4">
								{ isProActive && floatingWidgetTabContent ? (
									floatingWidgetTabContent
								) : (
									<Switch
										aria-label={ __(
											'Enable Floating Widget',
											'surecookie'
										) }
										id="floating-widget-switch-free"
										label={ {
											heading: __(
												'Enable Floating Widget',
												'surecookie'
											),
											description: (
												<span>
													<a
														href={ getSureCookieLink(
															'pricing_reconsent_banner',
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
														'to show a floating cookie preferences button on every page.',
														'surecookie'
													) }
												</span>
											),
										} }
										size="sm"
										value={ false }
										disabled
									/>
								) }
							</div>
						) }
					</div>

					<ActionCard />
				</>
			) }
		</PageContentWrapper>
	);
};

export default ReConsent;
