import { Topbar } from '@bsf/force-ui';
import { Eye, EyeOff } from 'lucide-react';
import { useSettings } from '../../context';

/**
 * Preview Button Component
 * Toggles the banner preview in admin panel
 */
export const PreviewButton = () => {
	const { getCurrentValue, updateSetting } = useSettings();
	const previewEnabled = getCurrentValue( 'preview_enabled' );

	const togglePreview = () => {
		updateSetting( 'preview_enabled', ! previewEnabled );
	};

	return (
		<Topbar.Item>
			<button
				onClick={ togglePreview }
				className="flex items-center gap-2 text-brand-primary-600 hover:text-brand-hover-700 font-medium text-sm transition-colors"
			>
				{ previewEnabled ? (
					<EyeOff size={ 18 } />
				) : (
					<Eye size={ 18 } />
				) }
				{ previewEnabled ? 'Hide Banner' : 'Preview Banner' }
			</button>
		</Topbar.Item>
	);
};

export default { PreviewButton };
