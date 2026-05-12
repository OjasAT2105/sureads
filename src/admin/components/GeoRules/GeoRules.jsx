import { useMemo, createInterpolateElement } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { applyFilters } from '@wordpress/hooks';
import { Text, RadioButton, Badge } from '@bsf/force-ui';
import { PageContentWrapper, ErrorBoundary } from '@/admin/components';
import { UpgradeNotice } from '@/shared/components';

/**
 * Geographic Targeting page (core plugin version).
 *
 * Renders the display mode radio toggle:
 * - "Show to all visitors worldwide" (always functional)
 * - "Show only where required by law" (Pro only — disabled with upgrade CTA)
 *
 * When Pro is active, it overrides this entire route via settingsRoutes filter.
 * This component is only rendered when Pro is NOT active.
 */
const GeoRules = () => {
	/**
	 * Pro extension content — allows Pro to inject custom content
	 * below the display mode selector via addFilter.
	 * When Pro is not active, this returns null.
	 */
	const proContent = useMemo(
		() => applyFilters( 'surecookie.geoRules.proContent', null ),
		[]
	);

	return (
		<ErrorBoundary>
			<PageContentWrapper
				pageTitle={ __( 'Geographic Targeting', 'surecookie' ) }
				pageDescription={ __(
					'Show the cookie banner only where you want, based on visitor location.',
					'surecookie'
				) }
			>
				<div className="space-y-6">
					{ /* Display mode selector */ }
					<div className="space-y-4">
						<div className="space-y-0.5">
							<Text size={ 14 } weight={ 500 } color="primary">
								{ __(
									'Where should the banner appear?',
									'surecookie'
								) }
							</Text>
							<Text as="p" size={ 14 } color="help">
								{ __(
									'Choose where the banner is shown. Visitors outside selected regions will not see it.',
									'surecookie'
								) }
							</Text>
						</div>

						<RadioButton.Group
							value="worldwide"
							columns={ 2 }
							onChange={ () => {} }
							className="grid gap-3"
							size="md"
						>
							{ /* Option 1: Worldwide (always enabled) */ }
							<RadioButton.Button
								value="worldwide"
								borderOn
								size="sm"
								label={ {
									heading: __(
										'Show to all visitors worldwide',
										'surecookie'
									),
									description: __(
										'Use the same experience for everyone, regardless of location.',
										'surecookie'
									),
								} }
							/>

							{ /* Option 2: Selected Regions (Pro only) */ }
							<RadioButton.Button
								value="selected_regions"
								borderOn
								size="sm"
								hideSelection={ true }
								badgeItem={
									<Badge
										label={ __( 'Pro', 'surecookie' ) }
										size={ 'sm' }
										type={ 'pill' }
										variant="blue"
										className="portal-space-type-badge"
									/>
								}
								label={ {
									heading: __(
										'Show only where required by law',
										'surecookie'
									),
									description: __(
										'Target specific regions with tailored consent experiences.',
										'surecookie'
									),
								} }
							/>
						</RadioButton.Group>
					</div>

					{ /* Summary for worldwide mode */ }
					<div className="p-4 rounded-lg border border-border-subtle bg-background-secondary space-y-1">
						<Text size={ 14 } weight={ 500 } color="primary">
							{ __(
								'Mode: Show to all visitors worldwide',
								'surecookie'
							) }
						</Text>
						<Text as="p" size={ 14 } color="help">
							{ __(
								'Your existing banner settings apply to all visitors. No geographic targeting is active.',
								'surecookie'
							) }
						</Text>
					</div>

					{ /* Upgrade notice */ }
					<UpgradeNotice
						title={ __(
							'Unlock Regional Targeting',
							'surecookie'
						) }
						description={ __(
							'Show banner only in selected regions, create custom regional rules, and control fallback behavior.',
							'surecookie'
						) }
						utmContent="geo_rules_banner"
					/>

					{ /* Pro extension content (null when Pro not active) */ }
					{ proContent }

					{ /* Location detection notice */ }
					<Text
						as="p"
						size={ 12 }
						color="help"
						className="text-right"
					>
						{ createInterpolateElement(
							__(
								'Location detection uses GeoLite2 data by MaxMind, available from <link>https://www.maxmind.com</link>.',
								'surecookie'
							),
							{
								link: (
									<a
										href="https://www.maxmind.com"
										target="_blank"
										rel="noopener noreferrer"
										className="no-underline hover:underline"
									>
										{ 'https://www.maxmind.com' }
									</a>
								),
							}
						) }
					</Text>
				</div>
			</PageContentWrapper>
		</ErrorBoundary>
	);
};

export default GeoRules;
