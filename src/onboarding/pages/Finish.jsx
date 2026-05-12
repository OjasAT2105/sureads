import { __ } from '@wordpress/i18n';
import { useNavigate } from 'react-router-dom';
import { Text } from '@bsf/force-ui';
import { Check } from 'lucide-react';
import FooterAction from '../components/FooterAction';

const Finish = () => {
	const navigate = useNavigate();

	const handleGoLive = () => {
		// Navigate to dashboard
		window.location.href = 'admin.php?page=surecookie#/dashboard';
	};

	const handleBack = () => {
		navigate( '/user-details' );
	};

	const features = [
		__(
			'Block non-essential cookies and trackers until explicit consent',
			'surecookie'
		),
		__(
			'Auto-discover common services, categorize them, and preconfigure safe rules',
			'surecookie'
		),
		__(
			'Keep all evidence of consent locally on the site, exportable on demand',
			'surecookie'
		),
	];

	return (
		<div className="space-y-6">
			{ /* Header Section */ }
			<div className="space-y-1">
				<Text as="h2" size={ 24 } weight={ 600 } color="primary">
					{ __( "You're all set. Let's go live 🚀", 'surecookie' ) }
				</Text>
				<Text
					as="p"
					size={ 14 }
					weight={ 400 }
					color="secondary"
					className="max-w-120"
				>
					{ __(
						'From consent logs to region-based preferences, SureCookie helps you stay compliant while building visitor trust.',
						'surecookie'
					) }
				</Text>
			</div>

			{ /* Benefits List */ }
			<div className="space-y-2">
				<Text as="h5" size={ 14 } weight={ 600 } color="primary">
					{ __(
						"Here's what SureCookie will do for you now:",
						'surecookie'
					) }
				</Text>
				<ul
					className="space-y-2"
					aria-label={ __( 'SureCookie Features', 'surecookie' ) }
				>
					{ features.map( ( feature, index ) => (
						<li key={ index } className="flex items-start gap-1.5">
							<Check
								size={ 16 }
								className="text-support-success mt-0.5 flex-shrink-0"
							/>
							<Text
								as="p"
								size={ 14 }
								weight={ 400 }
								color="secondary"
							>
								{ feature }
							</Text>
						</li>
					) ) }
				</ul>
			</div>

			<FooterAction
				className="md:!mt-8"
				prevButtonProps={ {
					label: __( 'Back', 'surecookie' ),
					onClick: handleBack,
				} }
				nextButtonProps={ {
					label: __( 'Go to Dashboard', 'surecookie' ),
					onClick: handleGoLive,
				} }
			/>
		</div>
	);
};

export default Finish;
