import { __ } from '@wordpress/i18n';
import { Button, Loader, toast } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import { cn, DotIcon } from '@/shared';

/**
 * Action card component for saving settings.
 *
 * @param {Object}   props                  - The component props.
 * @param {Function} props.validateSettings - Function to validate settings before saving.
 * @return {JSX.Element} The action card component.
 */
const ActionCard = ( { validateSettings } ) => {
	const { hasChanges, isSaving, saveSettings } = useSettings();

	const handleSave = async () => {
		if ( isSaving || ! hasChanges ) {
			return;
		}
		// Run optional caller-provided validation before saving.
		if ( typeof validateSettings === 'function' ) {
			const isValid = validateSettings();
			if ( ! isValid ) {
				return;
			}
		}

		const result = await saveSettings();
		if ( result.success ) {
			toast.success( __( 'Settings saved!', 'surecookie' ), {
				description: __(
					'Your settings have been successfully saved.',
					'surecookie'
				),
			} );
			setTimeout( () => {
				const event = new CustomEvent( 'settingsSaved' );
				window.dispatchEvent( event );
			}, 100 );
		} else {
			toast.error( __( 'Save failed!', 'surecookie' ), {
				description:
					result?.message ??
					__(
						'There was an error saving your settings. Please try again.',
						'surecookie'
					),
			} );
		}
	};

	const getIcon = () => {
		if ( isSaving ) {
			return <Loader variant="secondary" />;
		}
		if ( hasChanges ) {
			return <DotIcon />;
		}
		return null;
	};

	return (
		<>
			<div className="flex justify-start gap-3 mt-6 mb-4">
				<Button
					type="button"
					onClick={ handleSave }
					className={ cn( {
						'cursor-not-allowed opacity-50': ! hasChanges,
					} ) }
					icon={ getIcon() }
				>
					{ isSaving
						? __( 'Saving…', 'surecookie' )
						: __( 'Save', 'surecookie' ) }
				</Button>
			</div>
		</>
	);
};

export default ActionCard;
