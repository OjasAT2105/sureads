import { useEffect, useState, useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Button, Tabs, Text, Loader, toast } from '@bsf/force-ui';
import { Copy, Check, ExternalLink, SquarePen, RefreshCcw } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';
import { PageContentWrapper } from '@/admin/components';
import { SelectWithCustomSearch } from '@/shared/components';
import { Notice } from '@/shared';
import { Tooltip } from '@/components';
import {
	searchPolicyPagesAPI,
	abortSearchPolicyPages,
	generateCookiePolicyPageAPI,
} from '@/admin/services/api';
import { useCookiePolicyPage } from '@/admin/query/hooks';

const SHORTCODE = '[surecookie_cookie_policy_content]';

const TAB_GENERATE = 'generate';
const TAB_SHORTCODE = 'shortcode';

const CookiePolicy = () => {
	const {
		getCurrentValue,
		updateSetting,
		saveSettings,
		hasChanges,
		isSaving,
		isLoading,
		isError,
	} = useSettings();

	const [ activeTab, setActiveTab ] = useState( TAB_GENERATE );
	const [ isGenerating, setIsGenerating ] = useState( false );
	const [ pageData, setPageData ] = useState( null );
	const [ copied, setCopied ] = useState( false );

	// Cookie Policy Page dropdown state (moved from BannerContent).
	const cookiePolicyPageId = getCurrentValue( 'cookie_policy_page_id' ) || 0;
	const [ cookiePolicyPageOption, setCookiePolicyPageOption ] =
		useState( null );
	const [ cookiePolicyPageWarning, setCookiePolicyPageWarning ] =
		useState( '' );

	// Shared react-query cache entry — PreviewBanner uses the same hook, so
	// only one network request fires even when both surfaces are mounted.
	const {
		data: post,
		isFetching: isPageDataLoading,
		isError: isPageDataError,
	} = useCookiePolicyPage( cookiePolicyPageId );

	// Derive dropdown option / warning / view+edit URLs from the shared query result.
	useEffect( () => {
		if ( ! cookiePolicyPageId ) {
			setCookiePolicyPageOption( null );
			setCookiePolicyPageWarning( '' );
			setPageData( null );
			return;
		}

		if ( isPageDataLoading ) {
			return;
		}

		if ( isPageDataError ) {
			setCookiePolicyPageOption( null );
			setCookiePolicyPageWarning(
				__(
					'The previously selected page no longer exists or could not be loaded.',
					'surecookie'
				)
			);
			setPageData( null );
			return;
		}

		if ( ! post || post.status !== 'publish' ) {
			setCookiePolicyPageOption( null );
			setCookiePolicyPageWarning(
				__(
					'The selected page is not published and will not appear to visitors.',
					'surecookie'
				)
			);
			setPageData( null );
			return;
		}

		setCookiePolicyPageWarning( '' );
		setCookiePolicyPageOption( {
			value: post.id,
			label: post.title || __( '(no title)', 'surecookie' ),
		} );
		setPageData( {
			page_id: post.id,
			view_url: post.link || '',
			edit_url:
				window.surecookieAdminData?.ajaxurl?.replace(
					'admin-ajax.php',
					`post.php?post=${ post.id }&action=edit`
				) || '',
		} );
	}, [ cookiePolicyPageId, post, isPageDataLoading, isPageDataError ] );

	// Abort any in-flight policy-page search request when the component unmounts.
	useEffect( () => {
		return () => {
			abortSearchPolicyPages();
		};
	}, [] );

	// Auto-save when settings change since this page has no dedicated Save button.
	useEffect( () => {
		if ( ! hasChanges || isSaving ) {
			return;
		}
		saveSettings();
	}, [ hasChanges, isSaving, saveSettings ] );

	const searchPages = useCallback( async ( keyword ) => {
		try {
			const results = await searchPolicyPagesAPI( keyword );
			return results.map( ( item ) => ( {
				value: item.id,
				label: item.title || __( '(no title)', 'surecookie' ),
			} ) );
		} catch {
			return [];
		}
	}, [] );

	const handleCookiePolicyPageChange = ( page ) => {
		setCookiePolicyPageOption( page || null );
		updateSetting( 'cookie_policy_page_id', page?.value || 0 );
	};

	const handleClearSelectedPage = () => {
		setCookiePolicyPageOption( null );
		setCookiePolicyPageWarning( '' );
		setPageData( null );
		updateSetting( 'cookie_policy_page_id', 0 );
	};

	const handleGenerate = async () => {
		setIsGenerating( true );
		try {
			const response = await generateCookiePolicyPageAPI();
			if ( response.success ) {
				setPageData( {
					page_id: response.page_id,
					edit_url: response.edit_url || '',
					view_url: response.view_url || '',
				} );

				// Auto-select the generated page in the dropdown.
				if ( ! response.already_exists ) {
					updateSetting( 'cookie_policy_page_id', response.page_id );
					setCookiePolicyPageOption( {
						value: response.page_id,
						label: __( 'Cookie Policy', 'surecookie' ),
					} );
					setCookiePolicyPageWarning( '' );
					toast.success(
						__(
							'Cookie Policy page created successfully!',
							'surecookie'
						)
					);
				} else {
					toast.success(
						__( 'Cookie Policy page already exists.', 'surecookie' )
					);
				}
			} else {
				toast.error(
					response.message ||
						__(
							'Failed to generate page. Please try again.',
							'surecookie'
						)
				);
			}
		} catch {
			toast.error(
				__(
					'An error occurred while generating the page. Please try again.',
					'surecookie'
				)
			);
		} finally {
			setIsGenerating( false );
		}
	};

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

	const hasExistingPage =
		!! pageData?.page_id &&
		cookiePolicyPageId > 0 &&
		! cookiePolicyPageWarning;

	return (
		<PageContentWrapper
			pageTitle={ __( 'Cookie Policy', 'surecookie' ) }
			pageDescription={ __(
				'Generate a cookie policy page or use a shortcode to display your cookie policy anywhere on your site.',
				'surecookie'
			) }
		>
			{ isLoading ? (
				<CookiePolicySkeleton />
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
					{ /* Cookie Policy Page Dropdown — standalone, outside tabs */ }
					<div className="space-y-1.5">
						<div className="flex items-center justify-between">
							<Text
								as="label"
								size={ 14 }
								weight={ 500 }
								color="primary"
								htmlFor="cookie-policy-page"
							>
								{ __( 'Cookie Policy Page', 'surecookie' ) }
							</Text>
							<Tooltip
								content={ __(
									'Clear selected page',
									'surecookie'
								) }
							>
								<Button
									variant="ghost"
									icon={
										<RefreshCcw className="!w-4 !h-4" />
									}
									onClick={ handleClearSelectedPage }
									disabled={ ! ( cookiePolicyPageId > 0 ) }
									className="p-0"
								/>
							</Tooltip>
						</div>
						<SelectWithCustomSearch
							id="cookie-policy-page"
							searchFn={ searchPages }
							onChange={ handleCookiePolicyPageChange }
							placeholder={ __( 'Select a Page', 'surecookie' ) }
							combobox
							value={ cookiePolicyPageOption }
						/>
						{ cookiePolicyPageWarning ? (
							<Text
								className="block"
								as="p"
								size={ 14 }
								color="error"
							>
								{ cookiePolicyPageWarning }
							</Text>
						) : (
							<Text
								className="block"
								as="p"
								size={ 14 }
								color="help"
							>
								{ __(
									'A link to this page will appear in the consent preferences modal footer.',
									'surecookie'
								) }
							</Text>
						) }
					</div>

					{ /* Tabs */ }
					<div className="space-y-4">
						<Tabs.Group
							className="w-full"
							size="md"
							variant="rounded"
							activeItem={ activeTab }
							onChange={ ( { event, value: { slug } } ) => {
								event.preventDefault();
								event.stopPropagation();
								setActiveTab( slug );
							} }
						>
							<Tabs.Tab
								slug={ TAB_GENERATE }
								text={ __( 'Auto Generate', 'surecookie' ) }
								className="text-sm"
							/>
							<Tabs.Tab
								slug={ TAB_SHORTCODE }
								text={ __( 'Shortcode', 'surecookie' ) }
								className="text-sm"
							/>
						</Tabs.Group>

						{ /* Auto Generate Tab */ }
						{ activeTab === TAB_GENERATE && (
							<div className="space-y-4">
								<Text as="p" size={ 14 } color="secondary">
									{ __(
										'Automatically create a published Cookie Policy page containing a dynamically generated cookie table that always stays up to date.',
										'surecookie'
									) }
								</Text>

								<div className="flex items-center gap-3 flex-wrap">
									{ isPageDataLoading &&
									cookiePolicyPageId > 0 ? (
											<>
												<div className="h-8 w-36 rounded-lg bg-background-secondary animate-pulse" />
												<div className="h-8 w-28 rounded-lg bg-background-secondary animate-pulse" />
												<div className="h-8 w-24 rounded-lg bg-background-secondary animate-pulse" />
											</>
										) : (
											<>
												<Button
													variant="primary"
													size="sm"
													onClick={ handleGenerate }
													disabled={
														isGenerating ||
													hasExistingPage
													}
													icon={
														isGenerating ? (
															<Loader variant="secondary" />
														) : null
													}
												>
													{ hasExistingPage
														? __(
															'Page Already Linked',
															'surecookie'
													  )
														: __(
															'Generate Cookie Policy Page',
															'surecookie'
													  ) }
												</Button>

												{ hasExistingPage &&
												pageData?.edit_url && (
													<Button
														variant="outline"
														size="sm"
														icon={
															<SquarePen
																size={ 16 }
															/>
														}
														onClick={ () =>
															window.open(
																pageData.edit_url,
																'_blank'
															)
														}
													>
														{ __(
															'Edit Page',
															'surecookie'
														) }
													</Button>
												) }

												{ hasExistingPage &&
												pageData?.view_url && (
													<Button
														variant="ghost"
														size="sm"
														icon={
															<ExternalLink
																size={ 16 }
															/>
														}
														onClick={ () =>
															window.open(
																pageData.view_url,
																'_blank'
															)
														}
													>
														{ __(
															'View Page',
															'surecookie'
														) }
													</Button>
												) }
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
										'Use this shortcode to display the cookie policy with a dynamically generated cookie table on any page or post. The table always reflects the latest scanned and custom cookies.',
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
									{ copied ? (
										<Check
											className="w-5 h-5 text-icon-success flex-shrink-0"
											aria-label={ __(
												'Copied!',
												'surecookie'
											) }
										/>
									) : (
										<Copy
											className="w-5 h-5 text-text-primary cursor-pointer hover:opacity-70 transition-opacity flex-shrink-0"
											onClick={ handleCopyShortcode }
											aria-label={ __(
												'Copy shortcode',
												'surecookie'
											) }
										/>
									) }
								</div>
							</div>
						) }
					</div>
				</>
			) }
		</PageContentWrapper>
	);
};

/**
 * Simple skeleton loader for the Cookie Policy page.
 */
const CookiePolicySkeleton = () => {
	return (
		<div className="space-y-6 animate-pulse">
			<div className="space-y-2">
				<div className="h-4 bg-gray-200 rounded w-32" />
				<div className="h-10 bg-gray-200 rounded" />
			</div>
			<div className="h-10 bg-gray-200 rounded w-64" />
			<div className="h-24 bg-gray-200 rounded" />
		</div>
	);
};

export default CookiePolicy;
