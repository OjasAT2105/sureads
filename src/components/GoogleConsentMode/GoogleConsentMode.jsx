import { createInterpolateElement } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { Switch, Input, Text, Button, Badge } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import ActionCard from '@/components/ActionCard';
import { PageContentWrapper } from '@/admin/components';
import {
	DeleteConfirmDialog,
	useDeleteConfirmDialog,
} from '@/shared/components';
import { Plus, Edit2, Trash2, AlertCircle } from 'lucide-react';
import useRegionRuleDrawer from './useRegionRuleDrawer';
import RegionRuleDrawer from './RegionRuleDrawer';

/**
 * Helper: Format consent status badges for a region rule entry.
 *
 * @param {Object} props      - Component props.
 * @param {Object} props.rule - Region rule object.
 * @return {JSX.Element[]} Array of badge elements.
 */
const ConsentBadges = ( { rule } ) => {
	const categories = [
		{ key: 'functional', label: __( 'Functional', 'surecookie' ) },
		{ key: 'analytics', label: __( 'Analytics', 'surecookie' ) },
		{ key: 'marketing', label: __( 'Marketing', 'surecookie' ) },
	];

	return (
		<div className="flex gap-1.5 flex-wrap">
			{ categories.map( ( cat ) => {
				const isGranted = !! rule[ cat.key ];
				return (
					<Badge
						key={ cat.key }
						label={ `${ cat.label }: ${
							isGranted
								? __( 'Granted', 'surecookie' )
								: __( 'Denied', 'surecookie' )
						}` }
						size="sm"
						type="pill"
						variant={ isGranted ? 'green' : 'neutral' }
					/>
				);
			} ) }
		</div>
	);
};

/**
 * Active Regional Rules section.
 *
 * Displays region consent default rules in a list with drawer-based CRUD,
 * following the same pattern as the "Active Regional Rules" UI in surecookie-pro
 * geographic-targeting module.
 *
 * @since 0.0.0-alpha.2
 */
const ActiveRegionalRules = () => {
	const { getCurrentValue, updateSetting, isSaving } = useSettings();

	const regionDefaults = getCurrentValue( 'gcm_region_defaults' ) || [];

	// Drawer state via useEntityDrawer pattern.
	const drawer = useRegionRuleDrawer();
	const deleteDialog = useDeleteConfirmDialog();

	/**
	 * Open drawer for adding a new region rule.
	 */
	const openDrawerForAdd = () => {
		drawer.openForAdd();
	};

	/**
	 * Open drawer for editing an existing region rule.
	 *
	 * @param {Object} rule  - The rule to edit.
	 * @param {number} index - Index in the regionDefaults array.
	 */
	const openDrawerForEdit = ( rule, index ) => {
		drawer.openForEdit( {
			id: index,
			region: ( rule.region || [] ).join( ', ' ),
			functional: rule.functional || false,
			analytics: rule.analytics || false,
			marketing: rule.marketing || false,
		} );
	};

	/**
	 * Handle drawer save — validates, then creates or updates.
	 */
	const handleDrawerSave = () => {
		const onValid = () => {
			const codes = ( drawer.formData.region ?? '' )
				.split( ',' )
				.map( ( code ) => code.trim().toUpperCase() )
				.filter( ( code ) =>
					/^[A-Z]{2}(-[A-Z0-9]{1,3})?$/.test( code )
				);

			if ( codes.length === 0 ) {
				return;
			}

			// Check for duplicate region codes
			const existingRules =
				drawer.mode === 'edit'
					? regionDefaults.filter( ( _, i ) => i !== drawer.entityId )
					: regionDefaults;

			const allExistingCodes = existingRules.flatMap(
				( r ) => r?.region ?? []
			);
			const duplicateCodes = codes.filter( ( code ) =>
				allExistingCodes.includes( code )
			);

			if ( duplicateCodes.length > 0 ) {
				// eslint-disable-next-line no-alert
				window.alert(
					sprintf(
						/* translators: %s: comma-separated duplicate region codes */
						__(
							'These region codes already exist in another rule: %s',
							'surecookie'
						),
						duplicateCodes.join( ', ' )
					)
				);
				return;
			}

			const newRule = {
				region: codes,
				functional: drawer.formData.functional,
				analytics: drawer.formData.analytics,
				marketing: drawer.formData.marketing,
			};

			let updated;
			if ( drawer.mode === 'edit' && drawer.entityId !== null ) {
				updated = [ ...regionDefaults ];
				updated[ drawer.entityId ] = newRule;
			} else {
				updated = [ ...regionDefaults, newRule ];
			}

			updateSetting( 'gcm_region_defaults', updated );
			drawer.close();
		};

		return drawer.handleSubmit( onValid, () => {} )();
	};

	/**
	 * Handle drawer cancel.
	 */
	const handleDrawerCancel = () => {
		drawer.close();
	};

	/**
	 * Open delete confirmation dialog.
	 *
	 * @param {Object} rule  - The rule to delete.
	 * @param {number} index - Index in the regionDefaults array.
	 */
	const handleDeleteRequest = ( rule, index ) => {
		deleteDialog.open( rule, { ruleIndex: index } );
	};

	/**
	 * Confirm deletion of a region rule.
	 */
	const confirmDelete = () => {
		const index = deleteDialog.ruleIndex;

		if ( typeof index !== 'number' ) {
			return;
		}

		const updated = regionDefaults.filter( ( _, i ) => i !== index );
		updateSetting( 'gcm_region_defaults', updated );
		deleteDialog.close();
	};

	return (
		<div className="space-y-4 py-2">
			{ /* Section header with Add button */ }
			<div>
				<Text as="p" size={ 14 } weight={ 500 } color="primary">
					{ __( 'Active Regional Rules', 'surecookie' ) }
				</Text>
				<Text as="p" size={ 14 } color="help" className="mt-0.5">
					{ __(
						'Set different default consent states per region. Google uses the most specific match (e.g., US-CA overrides US).',
						'surecookie'
					) }
				</Text>
			</div>
			{ /* Rules list */ }
			{ regionDefaults.length > 0 ? (
				<div className="space-y-2">
					{ regionDefaults.map( ( rule, index ) => {
						if ( ! rule || typeof rule !== 'object' ) {
							return null;
						}
						// Use stable key based on region codes to prevent reconciliation issues
						const ruleKey =
							rule.region && rule.region.length > 0
								? rule.region.join( '-' )
								: `rule-${ index }`;
						return (
							<div
								key={ ruleKey }
								className="flex items-center justify-between p-3 rounded-lg border border-border-subtle bg-background-primary hover:border-border-strong transition-colors"
							>
								<div className="flex-1 min-w-0 space-y-1.5">
									<div className="flex items-center gap-2 flex-wrap">
										{ ( rule.region || [] ).map(
											( code ) => (
												<Badge
													key={ code }
													label={ code }
													size="sm"
													type="pill"
													variant="blue"
												/>
											)
										) }
									</div>
									<ConsentBadges rule={ rule } />
								</div>

								<div className="flex items-center gap-1 ml-3 flex-shrink-0">
									<Button
										variant="ghost"
										size="xs"
										icon={
											<Edit2 className="w-3.5 h-3.5" />
										}
										onClick={ () =>
											openDrawerForEdit( rule, index )
										}
										aria-label={ `${ __(
											'Edit rule for',
											'surecookie'
										) } ${ ( rule.region || [] ).join(
											', '
										) }` }
									/>
									<Button
										variant="ghost"
										size="xs"
										icon={
											<Trash2 className="w-3.5 h-3.5" />
										}
										onClick={ () =>
											handleDeleteRequest( rule, index )
										}
										className="text-text-tertiary hover:text-text-error"
										aria-label={ `${ __(
											'Delete rule for',
											'surecookie'
										) } ${ ( rule.region || [] ).join(
											', '
										) }` }
									/>
								</div>
							</div>
						);
					} ) }
				</div>
			) : (
				<div className="p-6 rounded-lg border border-border-subtle border-dashed text-center">
					<Text as="p" size={ 14 } color="help">
						{ __(
							'No regional rules configured. The global default (deny all except essential) applies to all visitors.',
							'surecookie'
						) }
					</Text>
				</div>
			) }

			{ /* Add Rule — full-width button at the bottom */ }
			<Button
				variant="outline"
				size="sm"
				onClick={ openDrawerForAdd }
				icon={ <Plus className="w-3.5 h-3.5" /> }
				className="w-full"
			>
				{ __( 'Add Rule', 'surecookie' ) }
			</Button>

			{ /* Region Rule Drawer */ }
			<RegionRuleDrawer
				isOpen={ drawer.isOpen }
				setIsOpen={ drawer.setIsOpen }
				mode={ drawer.mode }
				formData={ drawer.formData }
				errors={ drawer.errors }
				register={ drawer.register }
				setFocus={ drawer.setFocus }
				onUpdate={ drawer.updateFormData }
				onSave={ handleDrawerSave }
				onCancel={ handleDrawerCancel }
				isSaving={ isSaving }
			/>

			{ /* Delete Confirmation Dialog */ }
			<DeleteConfirmDialog
				isOpen={ deleteDialog.isOpen }
				onClose={ deleteDialog.close }
				onConfirm={ confirmDelete }
				title={ __( 'Delete Regional Rule', 'surecookie' ) }
				description={ __(
					'Are you sure you want to delete this regional consent rule? Visitors from this region will use the global default.',
					'surecookie'
				) }
				isDeleting={ deleteDialog.deleting }
			/>
		</div>
	);
};

/**
 * Google Consent Mode v2 Settings Component
 *
 * Implements Critical Fixes #7, #8, #9 from expert review:
 * - Status indicator (Fix #7)
 * - Progressive disclosure with Accordion (Fix #8)
 * - Removed Basic/Advanced mode, use individual toggles (Fix #9)
 */
const GoogleConsentMode = () => {
	const { getCurrentValue, updateSetting } = useSettings();

	const gcmEnabled = getCurrentValue( 'gcm_enabled' ) ?? false;

	const handleGcmToggle = ( checked ) => {
		updateSetting( 'gcm_enabled', checked );
	};

	const handleWaitTimeChange = ( value ) => {
		// Allow empty string so user can clear and retype.
		if ( value === '' ) {
			return;
		}

		const numValue = parseInt( value, 10 );

		if ( isNaN( numValue ) ) {
			return;
		}

		// Clamp to 0-2000ms range instead of silently rejecting.
		const clamped = Math.max( 0, Math.min( 2000, numValue ) );
		updateSetting( 'gcm_wait_for_update', clamped );
	};

	return (
		<PageContentWrapper
			pageTitle={ __( 'Google Consent Mode v2', 'surecookie' ) }
			pageDescription={ createInterpolateElement(
				__(
					'Automatically communicate user consent preferences to Google services.',
					'surecookie'
				),
				{
					br: <br />,
					em: <em className="text-text-secondary not-italic" />,
				}
			) }
		>
			{ /* Main Toggle */ }
			<div className="flex items-center justify-between">
				<Switch
					aria-label={ __(
						'Enable Google Consent Mode Switch',
						'surecookie'
					) }
					id="gcm-enabled-switch"
					label={ {
						heading: __(
							'Enable Google Consent Mode',
							'surecookie'
						),
						description: __(
							'Supported services: Analytics 4, Google Ads, Tag Manager, Campaign Manager 360, Ad Manager, Floodlight, and DV360',
							'surecookie'
						),
					} }
					onChange={ handleGcmToggle }
					size="sm"
					value={ gcmEnabled }
				/>
			</div>

			{ /* Settings - Only Show When Enabled */ }
			{ gcmEnabled && (
				<div className="space-y-1.5 py-2">
					<Text
						as="label"
						size={ 14 }
						weight={ 500 }
						color="primary"
						htmlFor="gcm-wait"
					>
						{ __( 'Wait Time (milliseconds)', 'surecookie' ) }
					</Text>
					<Input
						id="gcm-wait"
						type="number"
						min={ 0 }
						max={ 2000 }
						step={ 100 }
						size="md"
						value={
							getCurrentValue( 'gcm_wait_for_update' ) ?? 500
						}
						onChange={ handleWaitTimeChange }
						className="w-full"
					/>
					<Text as="p" size={ 14 } color="help">
						{ __(
							'How long Google services wait for consent before making requests. Default: 500ms. Range: 0–2000ms.',
							'surecookie'
						) }
					</Text>

					{ /* Active Regional Rules */ }
					<ActiveRegionalRules />

					{ /* Compliance Notice - Quick Tip Style */ }
					<div className="mt-6 p-4 bg-background-secondary border border-border-subtle rounded-lg space-y-2">
						<div className="flex items-start gap-2">
							<AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
							<div className="flex-1">
								<Text
									as="p"
									size={ 14 }
									weight={ 600 }
									color="primary"
								>
									{ __(
										'Mandatory for EU/EEA as of March 2024',
										'surecookie'
									) }
								</Text>
								<Text
									as="p"
									size={ 14 }
									color="help"
									className="mt-1"
								>
									{ __(
										'Google now requires Consent Mode v2 for all websites using Google services in the European Economic Area.',
										'surecookie'
									) }
								</Text>
								<a
									href="https://developers.google.com/tag-platform/security/guides/consent"
									target="_blank"
									rel="noopener noreferrer"
									className="text-sm text-blue-600 hover:text-blue-700 underline mt-2 inline-block"
								>
									{ __(
										'Learn more about Google Consent Mode v2 →',
										'surecookie'
									) }
								</a>
							</div>
						</div>
					</div>
				</div>
			) }

			<ActionCard />
		</PageContentWrapper>
	);
};

export default GoogleConsentMode;
