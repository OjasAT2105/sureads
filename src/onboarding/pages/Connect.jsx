import { __ } from '@wordpress/i18n';
import { Text, Container, Loader } from '@bsf/force-ui';
import { Check, CircleCheckBig } from 'lucide-react';
import { Fragment } from '@wordpress/element';
import { useOnboardingNavigation } from '@/onboarding/hooks';
import { useOnboardingAuth } from '@/shared/hooks';
import FooterAction from '@/onboarding/components/FooterAction';
import { SureCookieLogo } from '@/shared';

const capabilities = [
	__( 'Classify cookies automatically', 'surecookie' ),
	__( 'Get smart compliance recommendations', 'surecookie' ),
	__( 'Generate privacy-compliant descriptions', 'surecookie' ),
];

const Connect = () => {
	const { gotoNextStep, gotoPreviousStep } = useOnboardingNavigation();
	const { isAuthenticated, isConnecting, handleConnect } =
		useOnboardingAuth();

	const handleBack = () => {
		gotoPreviousStep();
	};

	const handleSkip = () => {
		gotoNextStep();
	};

	const handleNext = () => {
		gotoNextStep();
	};

	return (
		<Fragment>
			{ /* Logo Section */ }
			<div className="flex justify-center mb-6">
				<SureCookieLogo className="size-10" />
			</div>

			{ /* Header */ }
			<Container className="gap-2 mb-6" direction="column">
				<Text
					as="h3"
					size={ 24 }
					weight={ 600 }
					color="primary"
					className="text-center"
				>
					{ __( 'Connect Your Account', 'surecookie' ) }
				</Text>
				<Text
					as="p"
					size={ 14 }
					weight={ 400 }
					color="secondary"
					className="text-center"
				>
					{ __(
						'Connect your SureCookie account to automatically classify cookies, generate compliant descriptions, and get smart recommendations for your privacy needs.',
						'surecookie'
					) }
				</Text>
			</Container>

			{ /* Capabilities Section */ }
			<Container
				className="p-3 gap-3 bg-background-secondary rounded-lg mb-6"
				direction="column"
			>
				<Text color="primary" weight={ 500 } size={ 14 }>
					{ __( "Here's what you can do:", 'surecookie' ) }
				</Text>
				<ul
					className="space-y-2"
					aria-label={ __( 'List of capabilities', 'surecookie' ) }
				>
					{ capabilities.map( ( capability ) => (
						<li
							key={ capability }
							className="flex items-center gap-2"
							aria-label={ capability }
						>
							<Check
								className="size-4 text-brand-primary-600 flex-shrink-0"
								aria-hidden="true"
							/>
							<Text size={ 14 } color="secondary" weight={ 400 }>
								{ capability }
							</Text>
						</li>
					) ) }
				</ul>
			</Container>

			{ /* Connection Status */ }
			{ isAuthenticated && (
				<div className="flex items-center gap-2 justify-center p-3 bg-background-success rounded-lg mb-6">
					<CircleCheckBig className="size-5 text-icon-success" />
					<Text size={ 14 } weight={ 500 } color="success">
						{ __( 'Connected to SureCookie', 'surecookie' ) }
					</Text>
				</div>
			) }

			{ /* Footer Actions */ }
			<FooterAction
				className="mt-6 md:!mt-6"
				prevButtonProps={ {
					label: __( 'Back', 'surecookie' ),
					onClick: handleBack,
					disabled: isConnecting,
				} }
				{ ...( isAuthenticated
					? {
						nextButtonProps: {
							label: __( 'Next', 'surecookie' ),
							onClick: handleNext,
						},
					  }
					: {
						skipButtonProps: {
							label: __( 'Skip', 'surecookie' ),
							onClick: handleSkip,
							disabled: isConnecting,
						},
						nextButtonProps: {
							label: isConnecting
								? __( 'Connecting…', 'surecookie' )
								: __( 'Connect', 'surecookie' ),
							onClick: handleConnect,
							disabled: isConnecting,
							icon: isConnecting ? (
								<Loader variant="secondary" />
							) : null,
						},
					  } ) }
			/>
		</Fragment>
	);
};

export default Connect;
