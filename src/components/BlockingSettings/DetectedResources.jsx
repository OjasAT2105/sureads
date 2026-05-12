import { __ } from '@wordpress/i18n';
import { Badge, Switch } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import { useScannedResources } from '@/admin/query/hooks/useScannedResources';

const CATEGORY_BADGE_MAP = {
	analytics: {
		label: __( 'Analytics', 'surecookie' ),
		variant: 'yellow',
	},
	marketing: {
		label: __( 'Marketing', 'surecookie' ),
		variant: 'red',
	},
	functional: {
		label: __( 'Functional', 'surecookie' ),
		variant: 'green',
	},
	essential: {
		label: __( 'Essential', 'surecookie' ),
		variant: 'neutral',
	},
};

const DEFAULT_BADGE = {
	label: __( 'Uncategorized', 'surecookie' ),
	variant: 'neutral',
};

const DetectedResources = () => {
	const { getCurrentValue, updateSetting } = useSettings();
	const { data, isLoading } = useScannedResources();

	const excludedDomains = getCurrentValue( 'excluded_scan_resources' ) || [];
	const replaceOnScan =
		getCurrentValue( 'replace_scan_resources_on_scan' ) ?? true;

	if ( isLoading ) {
		return (
			<div className="mt-6 p-4 bg-background-secondary rounded-lg animate-pulse">
				<div className="h-4 bg-gray-200 rounded w-1/3 mb-4" />
				<div className="h-32 bg-gray-200 rounded" />
			</div>
		);
	}

	const scripts = data?.scripts || [];
	const iframes = data?.iframes || [];
	const allResources = [
		...scripts.map( ( s ) => ( { ...s, type: 'Script' } ) ),
		...iframes.map( ( i ) => ( { ...i, type: 'Iframe' } ) ),
	];

	if ( allResources.length === 0 ) {
		return (
			<div className="mt-6 p-4 border border-border-subtle rounded-lg">
				<h3 className="text-sm font-medium text-text-primary mb-1">
					{ __( 'Detected Resources', 'surecookie' ) }
				</h3>
				<p className="text-sm text-text-tertiary">
					{ __(
						'No scan data available. Run a scan to detect third-party resources.',
						'surecookie'
					) }
				</p>
			</div>
		);
	}

	const handleExcludeToggle = ( domain, isExcluded ) => {
		const updated = isExcluded
			? excludedDomains.filter( ( d ) => d !== domain )
			: [ ...excludedDomains, domain ];
		updateSetting( 'excluded_scan_resources', updated );
	};

	const handleReplaceToggle = ( checked ) => {
		updateSetting( 'replace_scan_resources_on_scan', checked );
	};

	return (
		<div className="mt-6 p-4 border border-border-subtle rounded-lg space-y-4">
			<div className="flex items-center justify-between">
				<div>
					<h3 className="text-sm font-medium text-text-primary">
						{ __( 'Detected Resources', 'surecookie' ) }
					</h3>
					<p className="text-xs text-text-tertiary mt-0.5">
						{ scripts.length > 0 &&
							`${ scripts.length } script${
								scripts.length !== 1 ? 's' : ''
							}` }
						{ scripts.length > 0 && iframes.length > 0 && ' + ' }
						{ iframes.length > 0 &&
							`${ iframes.length } iframe${
								iframes.length !== 1 ? 's' : ''
							}` }{ ' ' }
						{ __( 'detected by scanner', 'surecookie' ) }
					</p>
				</div>
				<Switch
					aria-label={ __(
						'Replace data on next scan',
						'surecookie'
					) }
					id="replace-scan-resources-switch"
					size="sm"
					value={ replaceOnScan }
					onChange={ handleReplaceToggle }
					label={ {
						heading: __(
							'Replace data on next scan',
							'surecookie'
						),
					} }
				/>
			</div>

			<div className="space-y-0">
				{ /* Header row */ }
				<div className="flex items-center gap-3 pb-2 border-b border-border-subtle text-xs font-medium text-text-tertiary uppercase">
					<div className="w-16 shrink-0">
						{ __( 'Type', 'surecookie' ) }
					</div>
					<div className="flex-1 min-w-0">
						{ __( 'Resource', 'surecookie' ) }
					</div>
					<div className="w-24 text-center">
						{ __( 'Category', 'surecookie' ) }
					</div>
					<div className="w-12 text-center">
						{ __( 'Block', 'surecookie' ) }
					</div>
				</div>

				{ /* Resource rows */ }
				{ allResources.map( ( resource ) => {
					const isExcluded = excludedDomains.includes(
						resource.domain
					);
					const badge =
						CATEGORY_BADGE_MAP[ resource.category ] ||
						DEFAULT_BADGE;
					return (
						<div
							key={ `${ resource.type }-${ resource.domain }` }
							className="flex items-center gap-3 py-2.5 border-b border-border-subtle last:border-b-0"
						>
							<div className="w-16 shrink-0">
								<Badge
									size="sm"
									variant="neutral"
									label={
										resource.type === 'Script'
											? __( 'Script', 'surecookie' )
											: __( 'Iframe', 'surecookie' )
									}
								/>
							</div>
							<div className="flex-1 min-w-0">
								{ resource.vendor ? (
									<>
										<div className="text-sm text-text-primary leading-tight">
											{ resource.vendor }
										</div>
										<div className="text-xs text-text-tertiary font-mono truncate">
											{ resource.domain }
										</div>
									</>
								) : (
									<>
										<div className="text-sm text-text-tertiary italic leading-tight">
											{ __( 'Unknown', 'surecookie' ) }
										</div>
										<div className="text-xs text-text-tertiary font-mono truncate">
											{ resource.domain }
										</div>
									</>
								) }
							</div>
							<div className="w-24">
								<Badge
									size="sm"
									variant={ badge.variant }
									label={ badge.label }
								/>
							</div>
							<div className="w-12 flex justify-end">
								<Switch
									aria-label={ `${ resource.domain } blocking toggle` }
									id={ `block-${ resource.type.toLowerCase() }-${ resource.domain.replace(
										/\./g,
										'-'
									) }` }
									size="sm"
									value={ ! isExcluded }
									onChange={ () =>
										handleExcludeToggle(
											resource.domain,
											isExcluded
										)
									}
								/>
							</div>
						</div>
					);
				} ) }
			</div>
		</div>
	);
};

export default DetectedResources;
