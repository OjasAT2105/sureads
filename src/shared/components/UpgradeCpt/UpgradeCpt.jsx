import { __ } from '@wordpress/i18n';
import { Button, Text } from '@bsf/force-ui';
import { Sparkles } from 'lucide-react';
import { getSureCookieLink } from '@/shared/utils/constants';

/**
 * UpgradeCpt Component -
 *
 * Props:
 *  - onClickUpgrade?: function
 *      Optional callback invoked when the "Upgrade Now" button is clicked.
 *      If not provided, the component will redirect to the pricing page.
 *  - utmContent?: string
 *      Edge identifier used to resolve a UTM-tagged pricing URL when
 *      `onClickUpgrade` is not provided. Defaults to the generic upgrade edge.
 *      The resolver prefixes this with `pricing_` before looking up the
 *      server-built website_links map.
 *  - title?: string
 *      Custom title text (defaults to 'Free Plan Limit Reached')
 *  - description?: string
 *      Custom description text (defaults to upgrade message)
 *  - buttonText?: string
 *      Custom button text (defaults to 'Upgrade Now')
 *  - showButton?: boolean
 *      Whether to show the upgrade button (defaults to true)
 *
 * @param {Object}   props                Component props
 * @param {Function} props.onClickUpgrade Optional callback for upgrade button click
 * @param {string}   props.utmContent     Optional UTM edge identifier for the fallback URL
 * @param {string}   props.title          Optional custom title
 * @param {string}   props.description    Optional custom description
 * @param {string}   props.buttonText     Optional custom button text
 * @param {boolean}  props.showButton     Optional flag to show/hide button
 * @return {JSX.Element}                  Rendered component
 */
const UpgradeCpt = ( {
	onClickUpgrade,
	utmContent = 'upgrade_cpt',
	title = __( 'Free Plan Limit Reached', 'surecookie' ),
	description = __(
		"You've used all available AI requests in your Free Plan. Upgrade to SureCookie Pro to keep using AI features.",
		'surecookie'
	),
	buttonText = __( 'Upgrade Now', 'surecookie' ),
	showButton = true,
} ) => {
	const handleUpgradeClick = () => {
		if ( typeof onClickUpgrade === 'function' ) {
			onClickUpgrade();
			return;
		}
		window.open(
			getSureCookieLink( `pricing_${ utmContent }`, 'pricing/' ),
			'_blank',
			'noopener,noreferrer'
		);
	};

	return (
		<div className="bg-background-secondary rounded-lg p-2">
			<div className="bg-background-primary rounded-md p-4 flex flex-col items-center gap-3">
				<Sparkles className="text-text-primary size-6" />
				<div className="text-center">
					<Text as="h3" size={ 16 } weight={ 600 } color="primary">
						{ title }
					</Text>
					<Text color="secondary" className="mt-1">
						{ description }
					</Text>
				</div>
				{ showButton && (
					<Button
						variant="primary"
						size="md"
						onClick={ handleUpgradeClick }
					>
						{ buttonText }
					</Button>
				) }
			</div>
		</div>
	);
};

export default UpgradeCpt;
