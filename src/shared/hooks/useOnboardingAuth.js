import { __ } from '@wordpress/i18n';
import { useState, useSyncExternalStore } from '@wordpress/element';
import { toast } from '@bsf/force-ui';
import { getAuth } from '@/onboarding/services/restAPI';
import useAuthPolling from './useAuthPolling';

const getInitialAuthState = () => {
	const { ai_authenticated } = window.surecookieOnboardingData || {};
	return ai_authenticated;
};

// Auth store with subscription support for cross-component sync
const authListeners = new Set();
const authStore = {
	isAuthenticated: getInitialAuthState(),
};

const subscribeToAuth = ( listener ) => {
	authListeners.add( listener );
	return () => authListeners.delete( listener );
};

const getAuthSnapshot = () => authStore.isAuthenticated;

const setAuthState = ( value ) => {
	authStore.isAuthenticated = value;
	authListeners.forEach( ( listener ) => listener() );
};

/**
 * Custom hook for handling authentication in onboarding
 *
 * @return {Object} Authentication state and handlers
 */
const useOnboardingAuth = () => {
	// Use useSyncExternalStore for cross-component auth state sync
	const isAuthenticated = useSyncExternalStore(
		subscribeToAuth,
		getAuthSnapshot
	);
	const [ isConnecting, setIsConnecting ] = useState( false );

	// Auth success handler
	const handleAuthSuccess = () => {
		setIsConnecting( false );
		setAuthState( true );
	};

	// Auth failure handler
	const handleAuthFailure = () => {
		setIsConnecting( false );
	};

	// Initialize auth polling hook
	const { openAuthPopup } = useAuthPolling(
		handleAuthSuccess,
		handleAuthFailure
	);

	// Connect handler
	const handleConnect = async () => {
		setIsConnecting( true );

		try {
			const response = await getAuth();

			if ( ! response?.success || ! response?.auth_url ) {
				toast.error(
					__( 'Failed to get authentication URL', 'surecookie' )
				);
				setIsConnecting( false );
				return;
			}

			// Open auth popup and start polling
			openAuthPopup( response.auth_url );
		} catch ( error ) {
			toast.error(
				__( 'An error occurred while connecting', 'surecookie' ),
				{
					description: error?.message || '',
				}
			);
			setIsConnecting( false );
		}
	};

	return {
		isAuthenticated,
		isConnecting,
		handleConnect,
	};
};

export default useOnboardingAuth;
