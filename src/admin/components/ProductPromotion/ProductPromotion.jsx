import { Button, Text } from '@bsf/force-ui';
import { isValidElement } from '@wordpress/element';

/**
 * @typedef {Object} InstallButtonProps
 * @property {string}                    label          Label for the install button.
 * @property {Function}                  onClick        Click handler for the install button.
 * @property {boolean}                   disabled       Whether the button is disabled.
 * @property {string}                    [className]    Additional class names for the button.
 * @property {import('react').ReactNode} [icon]         Icon for the button.
 * @property {string}                    [iconPosition] Position of the icon relative to the label.
 */

/**
 * Product promotion component for the Product promotion dashboard widget.
 *
 * @param {Object}                    props                       Component props.
 * @param {string}                    props.title                 Title of the promotion.
 * @param {string}                    props.description           Description of the promotion.
 * @param {string}                    props.bannerImage           URL of the banner image.
 * @param {InstallButtonProps}        [props.installButtonProps]  Props for the install button.
 * @param {import('react').ReactNode} [props.renderInstallButton] Custom render function for the install button.
 * @return {JSX.Element} The ProductPromotion component.
 */
const ProductPromotion = ( {
	title = '',
	description = '',
	bannerImage = '',
	installButtonProps,
	renderInstallButton,
} ) => {
	const handleInstall = () => {
		if ( typeof installButtonProps.onClick !== 'function' ) {
			return;
		}
		installButtonProps?.onClick?.();
	};

	const renderButton = () => {
		if ( isValidElement( renderInstallButton ) ) {
			return renderInstallButton;
		}

		if ( typeof renderInstallButton === 'function' ) {
			return renderInstallButton();
		}

		return (
			<Button
				variant="secondary"
				type="button"
				size="sm"
				onClick={ handleInstall }
				{ ...installButtonProps }
			>
				{ installButtonProps?.label }
			</Button>
		);
	};

	return (
		<div className="flex flex-col gap-4 p-5 bg-background-primary rounded-2xl border border-border-subtle shadow-sm">
			{ /* Image placeholder per Figma: h=138, rounded, soft shadow, pastel bg */ }
			<div className="h-auto w-full rounded-md shadow-lg object-cover bg-background-secondary overflow-clip border border-border-subtle">
				<img src={ bannerImage } alt={ title } />
			</div>

			<div className="flex flex-col gap-1 px-1">
				<Text
					as="p"
					size={ 16 }
					weight={ 600 }
					className="text-text-primary"
				>
					{ title }
				</Text>
				<Text
					as="p"
					size={ 14 }
					weight={ 400 }
					className="text-text-secondary"
				>
					{ description }
				</Text>
			</div>

			<div className="flex mt-1">{ renderButton() }</div>
		</div>
	);
};

export default ProductPromotion;
