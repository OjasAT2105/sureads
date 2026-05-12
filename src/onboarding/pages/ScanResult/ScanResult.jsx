import { __ } from '@wordpress/i18n';
import { useState, useMemo } from '@wordpress/element';
import { Text } from '@bsf/force-ui';
import CookieCategoryCard from './CookieCategoryCard';
import FooterAction from '@/onboarding/components/FooterAction';
import { useOnboardingNavigation } from '@/onboarding/hooks';

const ScanResult = () => {
	const { gotoNextStep, gotoPreviousStep } = useOnboardingNavigation();

	// Get centralized category definitions from PHP
	const cookieCategoires = window.surecookieAdminData?.cookieCategories || {};

	// Create categories array using centralized definitions
	const categoriesArray = useMemo(
		() => [
			{
				id: 'essential',
				label:
					cookieCategoires.essential?.name ||
					__( 'Essential', 'surecookie' ),
				description:
					cookieCategoires.essential?.description ||
					__(
						'These cookies are essential for the website to function properly.',
						'surecookie'
					),
				checked: true,
				required: true,
			},
			{
				id: 'functional',
				label:
					cookieCategoires.functional?.name ||
					__( 'Functional', 'surecookie' ),
				description:
					cookieCategoires.functional?.description ||
					__(
						'Enable the website to provide enhanced functionality and personalization.',
						'surecookie'
					),
				checked: false,
				required: false,
			},
			{
				id: 'analytics',
				label:
					cookieCategoires.analytics?.name ||
					__( 'Analytics', 'surecookie' ),
				description:
					cookieCategoires.analytics?.description ||
					__(
						'These cookies help us understand how visitors interact with the website.',
						'surecookie'
					),
				checked: false,
				required: false,
			},
			{
				id: 'marketing',
				label:
					cookieCategoires.marketing?.name ||
					__( 'Marketing', 'surecookie' ),
				description:
					cookieCategoires.marketing?.description ||
					__(
						'These cookies may be set through our site by our advertising partners.',
						'surecookie'
					),
				checked: false,
				required: false,
			},
			{
				id: 'uncategorized',
				label:
					cookieCategoires.uncategorized?.name ||
					__( 'Uncategorized', 'surecookie' ),
				description:
					cookieCategoires.uncategorized?.description ||
					__(
						'Provider or function is unknown, requiring manual categorization.',
						'surecookie'
					),
				checked: false,
				required: false,
			},
		],
		[ cookieCategoires ]
	);

	const [ categories, setCategories ] = useState( categoriesArray );

	const handleToggle = ( id ) => {
		setCategories( ( prev ) =>
			prev.map( ( cat ) => {
				if ( cat.id === id && ! cat.required ) {
					return { ...cat, checked: ! cat.checked };
				}
				return cat;
			} )
		);
	};

	const handleAutoConfigure = () => {
		gotoNextStep();
	};

	const handleSkip = () => {
		gotoNextStep();
	};

	const handleBack = () => {
		gotoPreviousStep();
	};

	return (
		<div className="space-y-6">
			{ /* Header */ }
			<div className="space-y-1">
				<Text
					as="h3"
					size={ 24 }
					weight={ 600 }
					className="text-gray-900"
				>
					{ __( 'We Found Cookies on Your Site', 'surecookie' ) }
				</Text>
				<Text
					as="p"
					size={ 14 }
					weight={ 400 }
					color="secondary"
					className="max-w-lg"
				>
					{ __(
						'Here’s what SureCookie detected and categorized. You can review, adjust, or auto-configure them for compliance.',
						'surecookie'
					) }
				</Text>
			</div>

			{ /* Content - List of Cards */ }
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
				{ categories.map( ( category ) => (
					<CookieCategoryCard
						key={ category.id }
						category={ category }
						onToggle={ handleToggle }
					/>
				) ) }
			</div>

			<FooterAction
				prevButtonProps={ {
					label: __( 'Back', 'surecookie' ),
					onClick: handleBack,
				} }
				nextButtonProps={ {
					label: __( 'Auto-Configure Selected', 'surecookie' ),
					onClick: handleAutoConfigure,
				} }
				skipButtonProps={ {
					label: __( 'Configure Later', 'surecookie' ),
					onClick: handleSkip,
				} }
			/>
		</div>
	);
};

export default ScanResult;
