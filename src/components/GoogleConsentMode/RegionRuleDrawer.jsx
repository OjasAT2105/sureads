import { useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Switch, Input, Text } from '@bsf/force-ui';
import { EntityDrawer } from '@/shared/components';

const TIMING = {
	FOCUS_DELAY: 200,
};

/**
 * Predefined region presets for quick setup.
 *
 * @since 0.0.0-alpha.2
 */
const REGION_PRESETS = [
	{
		label: __( 'EU/EEA (GDPR)', 'surecookie' ),
		codes: 'EU',
		functional: false,
		analytics: false,
		marketing: false,
	},
	{
		label: __( 'California (CCPA)', 'surecookie' ),
		codes: 'US-CA',
		functional: true,
		analytics: true,
		marketing: false,
	},
	{
		label: __( 'United Kingdom', 'surecookie' ),
		codes: 'GB',
		functional: false,
		analytics: false,
		marketing: false,
	},
	{
		label: __( 'Brazil (LGPD)', 'surecookie' ),
		codes: 'BR',
		functional: false,
		analytics: false,
		marketing: false,
	},
];

/**
 * Drawer component for adding/editing a regional consent default rule.
 *
 * Follows the EntityDrawer pattern used by CategoryDrawer and CookieDrawer.
 *
 * @param {Object}   props           - Component props.
 * @param {boolean}  props.isOpen    - Whether the drawer is open.
 * @param {Function} props.setIsOpen - Function to set drawer open state.
 * @param {string}   props.mode      - 'add' or 'edit'.
 * @param {Object}   props.formData  - Current form data.
 * @param {Object}   props.errors    - Current validation errors.
 * @param {Function} props.register  - Form field registration function.
 * @param {Function} props.setFocus  - Imperative focus function.
 * @param {Function} props.onUpdate  - Field update function.
 * @param {Function} props.onSave    - Save handler.
 * @param {Function} props.onCancel  - Cancel handler.
 * @param {boolean}  props.isSaving  - Whether save is in progress.
 * @return {JSX.Element} The region rule drawer component.
 * @since 0.0.0-alpha.2
 */
const RegionRuleDrawer = ( {
	isOpen,
	setIsOpen,
	mode,
	formData,
	errors,
	register,
	setFocus,
	onUpdate,
	onSave,
	onCancel,
	isSaving = false,
} ) => {
	const isEditMode = mode === 'edit';

	// Focus the region input when drawer opens.
	useEffect( () => {
		if ( ! isOpen ) {
			return;
		}
		const timer = setTimeout( () => {
			if ( typeof setFocus === 'function' ) {
				setFocus( 'region' );
			}
		}, TIMING.FOCUS_DELAY );
		return () => clearTimeout( timer );
	}, [ isOpen, setFocus ] );

	/**
	 * Apply a quick preset to the form.
	 *
	 * @param {Object} preset - The preset to apply.
	 */
	const handlePresetClick = ( preset ) => {
		onUpdate( 'region', preset.codes );
		onUpdate( 'functional', preset.functional );
		onUpdate( 'analytics', preset.analytics );
		onUpdate( 'marketing', preset.marketing );
	};

	return (
		<EntityDrawer
			isOpen={ isOpen }
			setIsOpen={ setIsOpen }
			title={
				isEditMode
					? __( 'Edit Regional Rule', 'surecookie' )
					: __( 'Add Regional Rule', 'surecookie' )
			}
			description={ __(
				'Set default consent state for visitors from this region. Google uses the most specific match.',
				'surecookie'
			) }
			saveLabel={
				isEditMode
					? __( 'Save', 'surecookie' )
					: __( 'Add Rule', 'surecookie' )
			}
			onSave={ onSave }
			onCancel={ onCancel }
			isSaving={ isSaving }
		>
			{ /* Quick presets — only show for new rules */ }
			{ ! isEditMode && (
				<div className="space-y-2">
					<Text as="p" size={ 14 } weight={ 500 } color="primary">
						{ __( 'Quick Presets', 'surecookie' ) }
					</Text>
					<div className="grid grid-cols-2 gap-2">
						{ REGION_PRESETS.map( ( preset ) => (
							<button
								key={ preset.codes }
								type="button"
								onClick={ () => handlePresetClick( preset ) }
								className="text-left p-2.5 border border-border-subtle rounded-md hover:border-brand-primary-600 hover:bg-brand-background-50 transition-colors"
								aria-label={
									__( 'Apply preset:', 'surecookie' ) +
									' ' +
									preset.label +
									' (' +
									preset.codes +
									')'
								}
							>
								<Text
									as="p"
									size={ 13 }
									weight={ 500 }
									color="primary"
								>
									{ preset.label }
								</Text>
								<Text
									as="p"
									size={ 12 }
									color="help"
									className="mt-0.5"
								>
									{ preset.codes }
								</Text>
							</button>
						) ) }
					</div>
				</div>
			) }

			{ /* Region codes input */ }
			<div className="space-y-1.5">
				<Text
					as="label"
					size={ 14 }
					weight={ 500 }
					color="primary"
					htmlFor="region-codes-input"
				>
					{ __( 'Region Codes', 'surecookie' ) }
					<Text as="span" color="error">
						{ ' *' }
					</Text>
				</Text>
				<Input
					{ ...register( 'region' ) }
					id="region-codes-input"
					size="md"
					placeholder="EU, US-CA, GB"
					error={ !! errors.region }
					aria-invalid={ !! errors.region }
					aria-describedby={
						errors.region
							? 'region-codes-error'
							: 'region-codes-help'
					}
					className="w-full"
				/>
				{ errors.region ? (
					<Text
						id="region-codes-error"
						role="alert"
						color="error"
						size={ 14 }
					>
						{ errors.region }
					</Text>
				) : (
					<Text
						id="region-codes-help"
						as="p"
						size={ 12 }
						color="help"
					>
						{ __(
							'Comma-separated ISO 3166 codes: EU, US, US-CA, GB, BR, etc.',
							'surecookie'
						) }
					</Text>
				) }
			</div>

			{ /* Default consent states */ }
			<div className="space-y-3">
				<Text as="p" size={ 14 } weight={ 500 } color="primary">
					{ __( 'Default Consent State', 'surecookie' ) }
				</Text>
				<Text as="p" size={ 14 } color="help">
					{ __(
						'Choose which categories are granted by default for visitors from this region before they interact with the banner.',
						'surecookie'
					) }
				</Text>

				<div className="space-y-3 pt-1">
					<Switch
						id="region-functional"
						size="sm"
						value={ formData.functional || false }
						onChange={ ( checked ) =>
							onUpdate( 'functional', checked )
						}
						label={ {
							heading: __( 'Functional Storage', 'surecookie' ),
							description: __(
								'Enables storage for site functionality like preferences and language.',
								'surecookie'
							),
						} }
						aria-label={ __(
							'Functional storage default',
							'surecookie'
						) }
					/>

					<Switch
						id="region-analytics"
						size="sm"
						value={ formData.analytics || false }
						onChange={ ( checked ) =>
							onUpdate( 'analytics', checked )
						}
						label={ {
							heading: __( 'Analytics Storage', 'surecookie' ),
							description: __(
								'Enables storage for analytics purposes like visit duration and page views.',
								'surecookie'
							),
						} }
						aria-label={ __(
							'Analytics storage default',
							'surecookie'
						) }
					/>

					<Switch
						id="region-marketing"
						size="sm"
						value={ formData.marketing || false }
						onChange={ ( checked ) =>
							onUpdate( 'marketing', checked )
						}
						label={ {
							heading: __(
								'Marketing / Ads Storage',
								'surecookie'
							),
							description: __(
								'Enables storage for advertising purposes including ad personalization and user data.',
								'surecookie'
							),
						} }
						aria-label={ __(
							'Marketing storage default',
							'surecookie'
						) }
					/>
				</div>
			</div>

			{ /* Info callout */ }
			<div className="p-3 rounded-md border border-border-subtle bg-background-secondary">
				<Text as="p" size={ 12 } color="help">
					{ __(
						'Essential cookies (security_storage) are always granted. These defaults apply before the visitor interacts with the consent banner.',
						'surecookie'
					) }
				</Text>
			</div>
		</EntityDrawer>
	);
};

export default RegionRuleDrawer;
