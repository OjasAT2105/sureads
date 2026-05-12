import { __ } from '@wordpress/i18n';
import { Text } from '@bsf/force-ui';
import { OnboardingStartIllustration } from '@/shared';
import { Fragment } from '@wordpress/element';
import FooterAction from '@/onboarding/components/FooterAction';
import { useOnboardingNavigation } from '@/onboarding/hooks';

const Start = () => {
	const { gotoNextStep } = useOnboardingNavigation();

	return (
		<Fragment>
			<div className="flex items-center flex-col md:flex-row">
				<div>
					<Text as="h3" size={ 30 } weight={ 600 }>
						{ __( 'Welcome to SureCookie', 'surecookie' ) }
					</Text>
					<Text
						as="p"
						size={ 16 }
						weight={ 600 }
						className="mt-1 mb-4"
					>
						{ __(
							'Privacy compliance made effortless 🍪',
							'surecookie'
						) }
					</Text>

					<div className="w-full md:hidden mb-4">
						<OnboardingStartIllustration className="mx-auto" />
					</div>

					<Text as="p" size={ 16 } weight={ 400 } color="secondary">
						{ __(
							"Let's make your website transparent, trustworthy, and fully compliant in minutes. SureCookie automatically detects, categorizes, and configures cookies so you can focus on growing your business.",
							'surecookie'
						) }
					</Text>
				</div>

				<div className="self-start hidden md:block">
					<OnboardingStartIllustration className="mx-auto" />
				</div>
			</div>
			<FooterAction
				className="mt-6 md:!mt-6"
				nextButtonProps={ {
					label: __( "Let's Get Started", 'surecookie' ),
					onClick: gotoNextStep,
					className: 'w-full md:w-fit mr-auto',
				} }
			/>
		</Fragment>
	);
};

export default Start;
