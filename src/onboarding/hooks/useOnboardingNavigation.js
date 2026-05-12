// Pages
import { useLocation, useNavigate } from 'react-router-dom';
import { Start, UserDetails, Finish, Scan, Connect } from '@/onboarding/pages';
import { useCallback, useMemo } from '@wordpress/element';
import { CronDisabledNotice } from '@/components';

export const ROUTES_CONFIG = Object.freeze( {
	start: {
		step: 1,
		Component: Start,
	},
	connect: {
		step: 2,
		Component: Connect,
	},
	scan: {
		step: 3,
		Component: Scan,
		notice: CronDisabledNotice,
	},
	'user-details': {
		step: 4,
		Component: UserDetails,
	},
	finish: {
		step: 5,
		Component: Finish,
	},
} );

/**
 * @typedef {Object} OnboardingNavigation
 * @property {string}   currentRoute     Current route.
 * @property {number}   currentStep      Current step.
 * @property {Function} gotoNextStep     Function to navigate to the next step.
 * @property {Function} gotoPreviousStep Function to navigate to the previous step.
 */

/**
 * Custom hook for onboarding navigation.
 *
 * @return {OnboardingNavigation} Navigation functions and variables.
 */
const useOnboardingNavigation = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const currentRoute = location.pathname.replace( '/', '' );
	const routeURLs = useMemo(
		() =>
			Object.entries( ROUTES_CONFIG )
				.sort( ( a, b ) => a[ 1 ].step - b[ 1 ].step )
				.map( ( [ path ] ) => path ),
		[]
	);
	const currentRouteIndex = useMemo(
		() => routeURLs.findIndex( ( route ) => route === currentRoute ),
		[ location.pathname ]
	);

	const gotoNextStep = useCallback( () => {
		navigate( `/${ routeURLs[ currentRouteIndex + 1 ] ?? '' }` );
	}, [ currentRouteIndex ] );

	const gotoPreviousStep = useCallback( () => {
		navigate( `/${ routeURLs[ currentRouteIndex - 1 ] ?? '' }` );
	}, [ currentRouteIndex ] );

	return {
		// Step variables
		currentRoute,
		currentStep: ROUTES_CONFIG[ currentRoute ]?.step ?? 1,
		// For navigating between onboarding steps
		gotoNextStep,
		gotoPreviousStep,
	};
};

export default useOnboardingNavigation;
