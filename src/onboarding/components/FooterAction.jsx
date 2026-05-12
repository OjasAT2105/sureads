import { Button } from '@bsf/force-ui';
import { cn } from '@/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * @typedef {Object} ButtonProps
 * @property {string}                    label        Button label.
 * @property {Function}                  onClick      Button click handler.
 * @property {import('react').ReactNode} icon         Button icon.
 * @property {'left' | 'right'}          iconPosition Icon position.
 * @property {string}                    className    Button class name.
 */

/**
 * @typedef {Object} FooterActionProps
 * @property {ButtonProps} [nextButtonProps] Props for the next button.
 * @property {ButtonProps} [prevButtonProps] Props for the previous button.
 * @property {ButtonProps} [skipButtonProps] Props for the skip button.
 * @property {string}      [className]       Class name.
 */

/**
 * Footer action component.
 *
 * @param {FooterActionProps} props Props for the footer action component.
 * @return {JSX.Element} The footer action component.
 */
const FooterAction = ( {
	nextButtonProps,
	prevButtonProps,
	skipButtonProps,
	className,
} ) => {
	return (
		<div
			className={ cn(
				'flex items-center justify-between gap-3 flex-col-reverse md:flex-row mt-8 md:mt-8',
				className
			) }
		>
			{ prevButtonProps && (
				<Button
					variant="outline"
					size="md"
					onClick={ prevButtonProps?.onClick }
					icon={ prevButtonProps?.icon ?? <ChevronLeft /> }
					iconPosition={ prevButtonProps?.iconPosition ?? 'left' }
					className={ cn(
						'w-full md:w-fit',
						prevButtonProps?.className
					) }
				>
					{ prevButtonProps.label }
				</Button>
			) }
			<div
				className={ cn(
					'flex flex-col md:flex-row items-center gap-3 justify-center md:justify-end w-full'
				) }
			>
				{ skipButtonProps && (
					<Button
						variant="ghost"
						size="md"
						onClick={ skipButtonProps?.onClick }
						icon={ skipButtonProps?.icon ?? null }
						iconPosition={ skipButtonProps?.iconPosition ?? 'left' }
						className={ cn(
							'text-text-tertiary',
							'w-full md:w-fit',
							skipButtonProps?.className
						) }
					>
						{ skipButtonProps.label }
					</Button>
				) }
				{ nextButtonProps && (
					<Button
						variant="primary"
						size="md"
						onClick={ nextButtonProps?.onClick }
						icon={ nextButtonProps?.icon ?? <ChevronRight /> }
						iconPosition={
							nextButtonProps?.iconPosition ?? 'right'
						}
						disabled={ nextButtonProps?.disabled ?? false }
						className={ cn(
							'w-full md:w-fit',
							nextButtonProps?.className
						) }
					>
						{ nextButtonProps.label }
					</Button>
				) }
			</div>
		</div>
	);
};

export default FooterAction;
