import {
	useState,
	useEffect,
	useRef,
	useCallback,
	createInterpolateElement,
} from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { X, ChevronRight } from 'lucide-react';
import SureCookieLogo from '@/shared/icons/SureCookieLogo';
import { getSureCookieLink } from '@/shared';

// Replace {cookie_policy_link} with the policy link; strip token if no URL is configured.
const renderModalDescription = ( {
	modalDescription,
	cookiePolicyUrl,
	cookiePolicyTitle,
} ) => {
	if ( ! modalDescription.includes( '{cookie_policy_link}' ) ) {
		return modalDescription;
	}

	if ( ! cookiePolicyUrl ) {
		return modalDescription
			.replace( /\s*\{cookie_policy_link\}\s*/g, ' ' )
			.replace( /\s+/g, ' ' )
			.trim();
	}

	const linkEl = (
		<a
			href={ cookiePolicyUrl }
			target="_blank"
			rel="noopener noreferrer"
			className="surecookie-modal-policy-link"
		>
			{ cookiePolicyTitle || __( 'Cookie Policy', 'surecookie' ) }
		</a>
	);

	return createInterpolateElement(
		modalDescription.replace( '{cookie_policy_link}', '<link />' ),
		{ link: linkEl }
	);
};

const PreferencesModal = ( {
	isOpen,
	onClose,
	onSave,
	settings = {},
	isPreview = false,
} ) => {
	const [ preferences, setPreferences ] = useState( {} );
	const [ categories, setCategories ] = useState( [] );
	const [ customCookies, setCustomCookies ] = useState( [] );
	const [ expandedCategories, setExpandedCategories ] = useState( [] ); // For accordion functionality
	const [ visibleCookieTables, setVisibleCookieTables ] = useState( [] );
	const [ isCategoriesLoading, setIsCategoriesLoading ] = useState( true );
	const [ announcement, setAnnouncement ] = useState( '' );
	const [ isMobile, setIsMobile ] = useState( window.innerWidth <= 768 );

	const modalRef = useRef( null );
	const triggerRef = useRef( null );
	const containerRef = useRef( null );

	// Capture the element that triggered the modal so focus can be returned on close
	useEffect( () => {
		if ( isOpen && containerRef.current ) {
			triggerRef.current =
				containerRef.current.ownerDocument.activeElement;
		}
	}, [ isOpen ] );

	// Return focus to trigger element when modal closes
	useEffect( () => {
		if ( ! isOpen && triggerRef.current ) {
			triggerRef.current.focus();
			triggerRef.current = null;
		}
	}, [ isOpen ] );

	// Reactively track viewport width for responsive footer layout
	useEffect( () => {
		const mediaQuery = window.matchMedia( '(max-width: 768px)' );
		const handleChange = ( e ) => setIsMobile( e.matches );
		mediaQuery.addEventListener( 'change', handleChange );
		return () => mediaQuery.removeEventListener( 'change', handleChange );
	}, [] );

	const toggleCookieTable = ( categoryId ) => {
		setVisibleCookieTables( ( prev ) => {
			if ( prev.includes( categoryId ) ) {
				return prev.filter( ( id ) => id !== categoryId );
			}
			return [ ...prev, categoryId ];
		} );
	};

	useEffect( () => {
		// Default categories - should match CookieCategories.jsx
		const defaultCategories =
			window.surecookiePublicSettings?.cookie_categories || {};

		// Use categories from settings if available, otherwise use defaults
		const loadedCategories =
			settings.cookie_categories &&
			Object.keys( settings.cookie_categories ).length
				? Object.values( settings.cookie_categories )
				: Object.values( defaultCategories );

		setCategories( loadedCategories );

		// Load custom cookies from settings if available
		const loadedCustomCookies =
			Object.values( settings?.custom_cookies ) || [];
		setCustomCookies( loadedCustomCookies );

		// Initialize preferences based on categories using IDs for consistency
		const initialPreferences = {};
		loadedCategories.forEach( ( cat ) => {
			// Only Essential category is always active by default
			initialPreferences[ cat.id ] =
				cat.id === 'essential' ? true : false;
		} );

		// Load saved preferences if available
		const saved = localStorage.getItem( 'surecookie_preferences' );
		if ( saved ) {
			try {
				const savedPrefs = JSON.parse( saved );
				// Merge with initial preferences, ensuring essential cookies stay enabled
				loadedCategories.forEach( ( cat ) => {
					if ( cat.id === 'essential' ) {
						initialPreferences[ cat.id ] = true;
					} else if ( savedPrefs[ cat.id ] !== undefined ) {
						initialPreferences[ cat.id ] = savedPrefs[ cat.id ];
					}
				} );
				setPreferences( initialPreferences );
			} catch ( e ) {
				setPreferences( initialPreferences );
			}
		} else {
			setPreferences( initialPreferences );
		}
		setIsCategoriesLoading( false );
	}, [ settings.cookie_categories, settings.custom_cookies, isOpen ] );

	// Reset expanded categories when modal closes
	useEffect( () => {
		if ( ! isOpen ) {
			setExpandedCategories( [] );
		}
	}, [ isOpen ] );

	// Move focus to modal when it opens
	useEffect( () => {
		if ( isOpen && modalRef.current ) {
			// Small delay to ensure the DOM is ready and screen readers pick up the focus
			// after potential CSS transitions/rendering.
			const timer = setTimeout( () => {
				modalRef.current.focus();
			}, 100 );
			return () => clearTimeout( timer );
		}
	}, [ isOpen ] );

	// Get all focusable elements inside a container
	const getFocusableElements = useCallback( ( container ) => {
		if ( ! container ) {
			return [];
		}
		return Array.from(
			container.querySelectorAll(
				'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
			)
		);
	}, [] );

	// Focus trap and Esc key handler
	const handleKeyDown = useCallback(
		( e ) => {
			if ( ! isOpen ) {
				return;
			}

			if ( e.key === 'Escape' ) {
				e.preventDefault();
				onClose();
				return;
			}

			if ( e.key !== 'Tab' ) {
				return;
			}

			const focusable = getFocusableElements( modalRef.current );
			if ( focusable.length === 0 ) {
				return;
			}

			const first = focusable[ 0 ];
			const last = focusable[ focusable.length - 1 ];

			if ( e.shiftKey ) {
				if ( modalRef.current.ownerDocument.activeElement === first ) {
					e.preventDefault();
					last.focus();
				}
			} else if (
				modalRef.current.ownerDocument.activeElement === last
			) {
				e.preventDefault();
				first.focus();
			}
		},
		[ isOpen, onClose, getFocusableElements ]
	);

	useEffect( () => {
		document.addEventListener( 'keydown', handleKeyDown );
		return () => document.removeEventListener( 'keydown', handleKeyDown );
	}, [ handleKeyDown ] );

	// Icon functionality removed

	const handleToggle = ( categoryId ) => {
		// Find if this category is essential (always required)
		const category = categories.find( ( cat ) => cat.id === categoryId );
		if ( category && category.id === 'essential' ) {
			return;
		} // Cannot disable essential cookies

		setPreferences( ( prev ) => ( {
			...prev,
			[ categoryId ]: ! prev[ categoryId ],
		} ) );
	};

	// Handle accordion toggle for cookie tables
	const toggleCategoryCookies = ( categoryId ) => {
		setExpandedCategories( ( prev ) =>
			prev.includes( categoryId )
				? prev.filter( ( id ) => id !== categoryId )
				: [ ...prev, categoryId ]
		);
	};

	const handleAcceptAll = () => {
		const allAccepted = {};
		categories.forEach( ( cat ) => {
			allAccepted[ cat.id ] = true;
		} );
		setPreferences( allAccepted );
		localStorage.setItem(
			'surecookie_preferences',
			JSON.stringify( allAccepted )
		);

		// Save consent through ConsentManager
		if ( window.surecookieManager ) {
			window.surecookieManager.saveConsent( allAccepted, 'accepted' );
		}

		setAnnouncement( __( 'All cookies accepted.', 'surecookie' ) );
		onSave( allAccepted );
	};

	const handleRejectAll = () => {
		const essentialOnly = {};
		categories.forEach( ( cat ) => {
			// Only enable essential cookies (those marked as required)
			// and explicitly set non-essential cookies to false
			if ( cat.id === 'essential' ) {
				essentialOnly[ cat.id ] = true;
			} else {
				essentialOnly[ cat.id ] = false;
			}
		} );
		setPreferences( essentialOnly );
		localStorage.setItem(
			'surecookie_preferences',
			JSON.stringify( essentialOnly )
		);

		// Save consent through ConsentManager
		if ( window.surecookieManager ) {
			window.surecookieManager.saveConsent( essentialOnly, 'declined' );
		}

		setAnnouncement(
			__( 'Non-essential cookies rejected.', 'surecookie' )
		);
		onSave( essentialOnly );
	};

	const handleSavePreferences = () => {
		localStorage.setItem(
			'surecookie_preferences',
			JSON.stringify( preferences )
		);

		// Save consent through ConsentManager
		if ( window.surecookieManager ) {
			window.surecookieManager.saveConsent(
				preferences,
				'partially_accepted'
			);
		}

		setAnnouncement(
			__( 'Preferences saved successfully.', 'surecookie' )
		);
		onSave( preferences );
	};

	// Cookie policy page link — read from admin preview settings prop first,
	// then fall back to the PHP-localized public settings.
	const cookiePolicyUrl =
		settings.cookie_policy_page_url ||
		window?.surecookiePublicSettings?.cookie_policy_page_url ||
		'';
	const cookiePolicyTitle =
		settings.cookie_policy_page_title ||
		window?.surecookiePublicSettings?.cookie_policy_page_title ||
		'';

	// Preview prop → localized public setting (already merged with PHP defaults).
	const modalHeading =
		settings.preferences_modal_heading ||
		window?.surecookiePublicSettings?.preferences_modal_heading ||
		'';
	const modalDescription =
		settings.preferences_modal_description ||
		window?.surecookiePublicSettings?.preferences_modal_description ||
		'';

	// Use CSS variables for colors - these will be inherited from palette or overridden by individual settings
	const effectiveTextColor =
		settings.text_color || 'var(--surecookie-banner-text-color, #374151)';
	const effectiveHeadingColor =
		settings.text_color || 'var(--surecookie-banner-text-color, #ffffff)';
	const effectiveBgColor =
		settings.banner_bg_color ||
		'var(--surecookie-banner-background-color, #111827)';
	const effectiveBorderColor = '#37415126';

	// Group custom cookies by category
	const getCookiesByCategory = ( categoryId ) => {
		return customCookies.filter(
			( cookie ) => cookie.category === categoryId
		);
	};

	// Live region is always rendered (even when modal is closed) so announcements
	// can still be read by screen readers after the modal dismisses.
	const liveRegion = (
		<div
			aria-live="polite"
			aria-atomic="true"
			className="surecookie-sr-only"
		>
			{ announcement }
		</div>
	);

	if ( ! isOpen ) {
		return liveRegion;
	}

	return (
		<div ref={ containerRef }>
			{ liveRegion }

			{ /* Backdrop — click outside to close */ }
			<div className="surecookie-modal-backdrop" onClick={ onClose }>
				{ /* Wrapper — centers modal when it fits; backdrop scrolls when it doesn't */ }
				<div className="surecookie-modal-wrapper">
					{ /* Modal dialog */ }
					<div
						ref={ modalRef }
						role="dialog"
						aria-modal="true"
						aria-labelledby="surecookie-modal-title"
						aria-describedby="surecookie-modal-description"
						className="surecookie-preferences-modal"
						style={ {
							backgroundColor: effectiveBgColor,
							color: effectiveTextColor,
							// Only set CSS variables if individual settings are provided
							...( settings.banner_bg_color && {
								'--surecookie-banner-background-color':
									settings.banner_bg_color,
							} ),
							...( settings.text_color && {
								'--surecookie-banner-text-color':
									settings.text_color,
							} ),
							...( settings.accept_btn_color && {
								'--surecookie-banner-primary-color':
									settings.accept_btn_color,
							} ),
						} }
						onClick={ ( e ) => e.stopPropagation() }
						tabIndex="-1"
					>
						{ /* Header */ }
						<div className="surecookie-modal-header">
							<div className="surecookie-modal-header-text">
								<h2
									id="surecookie-modal-title"
									className="surecookie-modal-title"
								>
									{ modalHeading }
								</h2>
								<p
									id="surecookie-modal-description"
									className="surecookie-modal-description"
								>
									{ renderModalDescription( {
										modalDescription,
										cookiePolicyUrl,
										cookiePolicyTitle,
									} ) }
								</p>
							</div>
							<button
								type="button"
								className="surecookie-modal-close-btn"
								onClick={ onClose }
								aria-label={ __(
									'Close privacy preferences dialog',
									'surecookie'
								) }
							>
								<X size={ 20 } aria-hidden="true" />
							</button>
						</div>
						{ /* Body - Scrollable Categories */ }
						<div className="surecookie-categories-wrapper">
							<div className="surecookie-categories-scroll">
								<div
									className="surecookie-categories-list"
									role="status"
									aria-live="polite"
									aria-busy={ isCategoriesLoading }
								>
									{ isCategoriesLoading &&
										[ 1, 2, 3, 4 ].map( ( i ) => (
											<div
												key={ i }
												className="surecookie-category-item"
												style={ {
													borderBottomColor:
														effectiveBorderColor,
												} }
											>
												<div className="surecookie-category-header">
													<div className="surecookie-category-trigger">
														<span className="surecookie-skeleton surecookie-skeleton-icon" />
														<span className="surecookie-skeleton surecookie-skeleton-title" />
													</div>
													{ i === 1 ? (
														<span className="surecookie-skeleton surecookie-skeleton-badge" />
													) : (
														<span className="surecookie-skeleton surecookie-skeleton-toggle" />
													) }
												</div>
											</div>
										) ) }
									{ ! isCategoriesLoading &&
										categories.map( ( category ) => {
											const isEnabled =
												preferences[ category.id ];
											const categoryCookies =
												getCookiesByCategory(
													category.id
												);
											const isExpanded =
												expandedCategories.includes(
													category.id
												);
											const detailsId = `surecookie-category-details-${ category.id }`;
											const tableId = `surecookie-cookie-table-${ category.id }`;

											return (
												<div
													key={ category.id }
													className="surecookie-category-item"
													style={ {
														borderBottomColor:
															effectiveBorderColor,
													} }
												>
													<div className="surecookie-category-header">
														{ /* Accordion trigger — converted to button for keyboard accessibility */ }
														<button
															type="button"
															className="surecookie-category-trigger"
															onClick={ () =>
																toggleCategoryCookies(
																	category.id
																)
															}
															aria-expanded={
																isExpanded
															}
															aria-controls={
																detailsId
															}
														>
															<span
																className={ `surecookie-expand-icon ${
																	isExpanded
																		? 'expanded'
																		: ''
																}` }
																style={ {
																	color: effectiveTextColor,
																} }
																aria-hidden="true"
															>
																<ChevronRight
																	size={ 18 }
																	strokeWidth={
																		2.5
																	}
																	focusable="false"
																/>
															</span>
															<span
																className="surecookie-category-name"
																style={ {
																	color: effectiveHeadingColor,
																} }
															>
																{
																	category.name
																}
															</span>
														</button>

														<div className="surecookie-category-controls">
															{ category.id ===
																'essential' && (
																<span
																	className="surecookie-always-active"
																	aria-hidden="true"
																>
																	{ __(
																		'Always Active',
																		'surecookie'
																	) }
																</span>
															) }

															{ /* Toggle switch */ }
															<button
																type="button"
																className="surecookie-toggle-btn"
																role="switch"
																aria-checked={
																	isEnabled
																		? 'true'
																		: 'false'
																}
																aria-label={
																	category.id ===
																	'essential'
																		? sprintf(
																			/* translators: %s: cookie category name */
																			__(
																				'%s: always active, cannot be disabled',
																				'surecookie'
																			),
																			category.name
																		  )
																		: category.name
																}
																onClick={ () =>
																	handleToggle(
																		category.id
																	)
																}
																aria-disabled={
																	category.id ===
																	'essential'
																}
																style={ {
																	backgroundColor:
																		isEnabled
																			? 'var(--surecookie-banner-primary-color, #2563eb)'
																			: '#D1D5DB',
																} }
															>
																<span
																	className={ `surecookie-toggle-knob ${
																		isEnabled
																			? 'checked'
																			: ''
																	}` }
																	aria-hidden="true"
																/>
															</button>
														</div>
													</div>

													{ /* Expandable Description & Cookie Table */ }
													<div
														id={ detailsId }
														className="surecookie-category-details"
														hidden={ ! isExpanded }
													>
														{ isExpanded && (
															<>
																{ category.description && (
																	<p className="surecookie-category-desc">
																		{
																			category.description
																		}
																	</p>
																) }

																{ categoryCookies.length >
																	0 && (
																	<>
																		{ /* "View Cookies" toggle — converted to button for keyboard accessibility */ }
																		<button
																			type="button"
																			className="surecookie-cookie-table-toggle"
																			onClick={ (
																				e
																			) => {
																				e.stopPropagation();
																				toggleCookieTable(
																					category.id
																				);
																			} }
																			aria-expanded={ visibleCookieTables.includes(
																				category.id
																			) }
																			aria-controls={
																				tableId
																			}
																		>
																			<span className="surecookie-cookie-table-label">
																				{ __(
																					'View Cookies',
																					'surecookie'
																				) }
																			</span>
																			<span
																				className={ `surecookie-table-chevron ${
																					visibleCookieTables.includes(
																						category.id
																					)
																						? 'expanded'
																						: ''
																				}` }
																				aria-hidden="true"
																			>
																				<ChevronRight
																					size={
																						16
																					}
																					strokeWidth={
																						2.5
																					}
																					focusable="false"
																				/>
																			</span>
																		</button>

																		<div
																			id={
																				tableId
																			}
																			className="surecookie-cookie-table-wrapper"
																			hidden={
																				! visibleCookieTables.includes(
																					category.id
																				)
																			}
																		>
																			{ visibleCookieTables.includes(
																				category.id
																			) && (
																				<table
																					className="surecookie-cookie-table"
																					aria-label={ sprintf(
																						/* translators: %s: cookie category name */
																						__(
																							'%s cookies details',
																							'surecookie'
																						),
																						category.name
																					) }
																				>
																					<thead>
																						<tr>
																							<th scope="col">
																								{ __(
																									'Name',
																									'surecookie'
																								) }
																							</th>
																							<th scope="col">
																								{ __(
																									'Provider',
																									'surecookie'
																								) }
																							</th>
																							<th scope="col">
																								{ __(
																									'Duration',
																									'surecookie'
																								) }
																							</th>
																							<th scope="col">
																								{ __(
																									'Expiry',
																									'surecookie'
																								) }
																							</th>
																						</tr>
																					</thead>
																					<tbody>
																						{ categoryCookies.map(
																							(
																								cookie
																							) => (
																								<tr
																									key={
																										cookie.id ||
																										`${ cookie.category }-${ cookie.name }`
																									}
																								>
																									<td>
																										{
																											cookie.name
																										}
																									</td>
																									<td>
																										{ cookie.provider ||
																											'-' }
																									</td>
																									<td>
																										{ cookie.duration ||
																											'-' }
																									</td>
																									<td>
																										{ cookie.expires ||
																											'-' }
																									</td>
																								</tr>
																							)
																						) }
																					</tbody>
																				</table>
																			) }
																		</div>
																	</>
																) }
															</>
														) }
													</div>
												</div>
											);
										} ) }
								</div>
							</div>
						</div>

						{ /* Footer with buttons */ }
						<div className="surecookie-modal-footer">
							{ isMobile ? (
								<>
									<div
										style={ {
											display: 'flex',
											gap: '8px',
										} }
									>
										<button
											type="button"
											className="surecookie-btn-outline surecookie-btn-sm"
											onClick={
												isPreview
													? undefined
													: handleAcceptAll
											}
											aria-disabled={
												isPreview ? 'true' : undefined
											}
										>
											{ __( 'Accept All', 'surecookie' ) }
										</button>

										<button
											type="button"
											className="surecookie-btn-outline surecookie-btn-sm"
											onClick={
												isPreview
													? undefined
													: handleRejectAll
											}
											aria-disabled={
												isPreview ? 'true' : undefined
											}
										>
											{ __( 'Reject All', 'surecookie' ) }
										</button>
									</div>

									<button
										type="button"
										className="surecookie-btn-primary surecookie-btn-sm"
										onClick={
											isPreview
												? undefined
												: handleSavePreferences
										}
										aria-disabled={
											isPreview ? 'true' : undefined
										}
									>
										{ __(
											'Confirm My Choices',
											'surecookie'
										) }
									</button>
								</>
							) : (
								<>
									<div className="surecookie-footer-actions">
										<button
											type="button"
											className="surecookie-btn-outline"
											onClick={
												isPreview
													? undefined
													: handleAcceptAll
											}
											aria-disabled={
												isPreview ? 'true' : undefined
											}
										>
											{ __( 'Accept All', 'surecookie' ) }
										</button>

										<button
											type="button"
											className="surecookie-btn-outline"
											onClick={
												isPreview
													? undefined
													: handleRejectAll
											}
											aria-disabled={
												isPreview ? 'true' : undefined
											}
										>
											{ __( 'Reject All', 'surecookie' ) }
										</button>
									</div>

									<button
										type="button"
										className="surecookie-btn-primary"
										onClick={
											isPreview
												? undefined
												: handleSavePreferences
										}
										aria-disabled={
											isPreview ? 'true' : undefined
										}
									>
										{ __(
											'Confirm My Choices',
											'surecookie'
										) }
									</button>
								</>
							) }
						</div>
						{ ! settings.remove_branding && (
							<div
								className="surecookie-modal-footer-branding"
								style={ {
									borderTopColor: '#37415126',
									justifyContent: 'flex-end',
								} }
							>
								<a
									href={ getSureCookieLink(
										'preferences_modal_branding'
									) }
									target="_blank"
									rel="noopener noreferrer"
									className="surecookie-modal-branding-content"
									aria-label={ __(
										'Powered by SureCookie (opens in new tab)',
										'surecookie'
									) }
								>
									<span aria-hidden="true">
										{ __( 'Powered by', 'surecookie' ) }
									</span>
									<SureCookieLogo
										width="10"
										height="12"
										aria-hidden={ true }
										focusable="false"
									/>
									<span aria-hidden="true">SureCookie</span>
								</a>
							</div>
						) }
					</div>
				</div>
				{ /* .surecookie-modal-wrapper */ }
			</div>
		</div>
	);
};

export default PreferencesModal;
