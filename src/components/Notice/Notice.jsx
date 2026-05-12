import { AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '@/shared/utils/helpers';
import { Text } from '@bsf/force-ui';

/**
 * @typedef {'warning'|'info'} NoticeType - Type of notice
 */

/**
 * Notice Component
 * A reusable alert/notice component displaying a message with an optional action button
 *
 * @example
 * <Notice
 *   type="warning"
 *   title="Conflicting Plugins Detected"
 *   description="It's recommended to deactivate them to avoid issues."
 *   buttonText="Deactivate Plugin"
 *   onButtonClick={() => handleDeactivate()}
 * />
 *
 * @param {Object}     props                 - Component props
 * @param {NoticeType} props.type            - Notice type: 'warning', 'info'
 * @param {string}     props.title           - Main title text
 * @param {string}     props.description     - Description or subtitle text
 * @param {string}     [props.buttonText]    - Optional button label text
 * @param {Function}   [props.onButtonClick] - Optional callback when button is clicked
 * @param {Function}   [props.onClose]       - Optional callback to show a close button
 * @return {JSX.Element} Notice component
 */
const Notice = ( {
	type = 'warning',
	title,
	description,
	buttonText,
	onButtonClick,
	onClose,
} ) => {
	const typeConfig = {
		warning: {
			bgColor: 'bg-amber-100',
			iconColor: 'text-support-warning',
			borderColor: '',
			textColor: 'text-text-primary',
			buttonColor: 'text-blue-500 hover:text-blue-600',
			icon: AlertTriangle,
		},
		info: {
			bgColor: 'bg-[#F0F7EB]',
			iconColor: 'text-brand-primary-600',
			borderColor: '',
			textColor: 'text-text-primary',
			buttonColor: 'text-brand-primary-600 hover:text-brand-hover-700',
			icon: Info,
		},
	};

	const config = typeConfig[ type ] || typeConfig.warning;
	const IconComponent = config.icon;

	return (
		<div
			className={ cn(
				'relative flex items-center justify-center gap-1 px-2 py-2',
				config.bgColor,
				config.borderColor
			) }
		>
			{ /* Icon */ }
			<div
				className={ cn(
					'inline-flex items-center flex-shrink-0 mr-1',
					config.iconColor
				) }
			>
				<IconComponent size={ 16 } />
			</div>

			{ /* Content */ }
			<div className="space-x-1">
				{ /* Title */ }
				{ title && (
					<Text
						as="p"
						size={ 12 }
						weight={ 500 }
						className={ cn( 'inline-block', config.textColor ) }
					>
						{ title }
					</Text>
				) }
				{ /* Description */ }
				{ description && (
					<Text
						as="p"
						size={ 12 }
						weight={ 400 }
						className={ cn( 'inline-block', config.textColor ) }
					>
						{ description }
					</Text>
				) }
			</div>

			{ /* Button */ }
			{ buttonText && (
				<button
					type="button"
					onClick={ onButtonClick }
					className={ cn(
						'flex-shrink-0 text-xs font-semibold transition-colors',
						config.buttonColor
					) }
				>
					{ buttonText }
				</button>
			) }

			{ /* Close Button */ }
			{ onClose && (
				<button
					type="button"
					onClick={ onClose }
					className="absolute right-2 inline-flex items-center p-1 rounded hover:bg-black/5 transition-colors"
					aria-label="Dismiss"
				>
					<X size={ 14 } className={ config.textColor } />
				</button>
			) }
		</div>
	);
};

export default Notice;
