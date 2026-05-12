import { __ } from '@wordpress/i18n';
import { Button, Topbar as FUITopbar, ProgressSteps } from '@bsf/force-ui';
import { X } from 'lucide-react';
import { SureCookieFullLogo } from '@/shared';
import { ROUTES_CONFIG } from '@/onboarding/hooks/useOnboardingNavigation';

const Topbar = ( { currentStep = 1 } ) => {
	const onExit = () => {
		window.location.href = '/wp-admin/admin.php?page=surecookie';
	};

	return (
		<FUITopbar className="w-full p-5 bg-transparent min-h-[unset] h-16">
			<FUITopbar.Left>
				{ /* Logo */ }
				<FUITopbar.Item>
					<SureCookieFullLogo />
				</FUITopbar.Item>
			</FUITopbar.Left>

			<FUITopbar.Middle className="max-w-fit hidden md:flex">
				{ /* Progress Steps */ }
				<ProgressSteps
					completedVariant="number"
					currentStep={ currentStep }
					size="sm"
					type="inline"
					variant="number"
				>
					{ Array.from( {
						length: Object.keys( ROUTES_CONFIG ).length - 1,
					} ).map( ( _, index ) => (
						<ProgressSteps.Step key={ index } />
					) ) }
				</ProgressSteps>
			</FUITopbar.Middle>

			<FUITopbar.Right className="min-w-fit">
				{ /* Actions */ }
				<Button
					size="sm"
					variant="ghost"
					onClick={ onExit }
					icon={ <X size={ 14 } /> }
					iconPosition="right"
					className="[&_svg]:size-3.5"
				>
					{ __( 'Exit Setup', 'surecookie' ) }
				</Button>
			</FUITopbar.Right>
		</FUITopbar>
	);
};

export default Topbar;
