import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@bsf/force-ui';
import { useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

// Internal imports
import { queryClient } from '@/admin/query';
import Layout from '@/onboarding/components/Layout';
import { ROUTES_CONFIG } from '@/onboarding/hooks/useOnboardingNavigation';
import { OnboardingStoreProvider } from '@/onboarding/store';

// Stylesheets
import './onboarding.scss';

/**
 * Onboarding application.
 *
 * @return {JSX.Element} Onboarding application.
 */
const App = () => {
	const location = useLocation();
	const currentRoute = location.pathname.replace( '/', '' ) || 'start';
	const currentStep = ROUTES_CONFIG[ currentRoute ]
		? ROUTES_CONFIG[ currentRoute ].step
		: 1;
	const NoticeComponent = ROUTES_CONFIG[ currentRoute ]?.notice ?? null;

	useEffect( () => {
		const separator = ' ‹ ';
		const titleSuffixIndex = document.title.indexOf( separator );
		const titleSuffix =
			titleSuffixIndex !== -1
				? document.title.slice( titleSuffixIndex )
				: '';

		document.title = `${ __(
			'Onboarding',
			'surecookie'
		) }${ titleSuffix }`;
	}, [] );

	return (
		<QueryClientProvider client={ queryClient }>
			<OnboardingStoreProvider>
				<Layout
					currentStep={ currentStep }
					renderNotice={ NoticeComponent && <NoticeComponent /> }
				>
					<Routes>
						<Route
							path="/"
							element={ <Navigate to="/start" replace /> }
						/>
						{ Object.entries( ROUTES_CONFIG ).map(
							( [ path, { Component } ] ) => (
								<Route
									key={ path }
									path={ `/${ path }` }
									element={ <Component /> }
								/>
							)
						) }
						<Route
							path="*"
							element={ <Navigate to="/start" replace /> }
						/>
					</Routes>
					<Toaster />
				</Layout>
			</OnboardingStoreProvider>
		</QueryClientProvider>
	);
};

export default App;
