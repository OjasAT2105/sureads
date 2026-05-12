/**
 * Admin Auth Hook
 *
 * Provides authentication status and connect functionality for admin components.
 */
import {
	useState,
	useCallback,
	useSyncExternalStore,
} from '@wordpress/element';
import { getAuthAPI } from '@/admin/services/api';
import useAuthPolling from './useAuthPolling';

// Global auth state for syncing across components.
let globalAuthState = {
	isAuthenticated:
		window?.surecookieAdminData?.ai_authenticated === true ||
		window?.surecookieAdminData?.ai_authenticated === 'true' ||
		window?.surecookieAdminData?.ai_authenticated === '1' ||
		window?.surecookieAdminData?.ai_authenticated === 1,
	email: window?.surecookieAdminData?.ai_auth_email || '',
};

// Subscribers for external store.
const subscribers = new Set();

/**
 * Notify all subscribers of state changes.
 */
const notifySubscribers = () => {
	subscribers.forEach( ( callback ) => callback() );
};

/**
 * Update global auth state.
 *
 * @param {Object} newState - New state to merge.
 */
export const updateGlobalAuthState = ( newState ) => {
	globalAuthState = { ...globalAuthState, ...newState };
	notifySubscribers();
};

/**
 * Subscribe to auth state changes.
 *
 * @param {Function} callback - Callback to invoke on state change.
 * @return {Function} Unsubscribe function.
 */
const subscribe = ( callback ) => {
	subscribers.add( callback );
	return () => subscribers.delete( callback );
};

/**
 * Get current auth state snapshot.
 *
 * @return {Object} Current auth state.
 */
const getSnapshot = () => globalAuthState;

/**
 * Hook to manage authentication state in admin components.
 *
 * @return {Object} Auth state and handlers.
 */
const useAdminAuth = () => {
	const authState = useSyncExternalStore( subscribe, getSnapshot );
	const [ isConnecting, setIsConnecting ] = useState( false );

	/**
	 * Handle successful authentication.
	 */
	const handleAuthSuccess = useCallback( async () => {
		try {
			const response = await getAuthAPI();
			// SendJson merges data at root level.
			if ( response?.success && response?.is_authenticated ) {
				updateGlobalAuthState( {
					isAuthenticated: true,
					email: response?.email || '',
				} );
				// Also update the window variable for consistency.
				if ( window?.surecookieAdminData ) {
					window.surecookieAdminData.ai_authenticated = true;
					window.surecookieAdminData.ai_auth_email =
						response?.email || '';
				}
			}
		} catch ( error ) {
			// eslint-disable-next-line no-console
			console.error(
				'SureCookie: Auth verification failed after successful polling.',
				error
			);
		}
		setIsConnecting( false );
	}, [] );

	/**
	 * Handle authentication failure.
	 */
	const handleAuthFailure = useCallback( () => {
		setIsConnecting( false );
	}, [] );

	const { openAuthPopup } = useAuthPolling(
		handleAuthSuccess,
		handleAuthFailure
	);

	/**
	 * Initiate the connect flow.
	 */
	const handleConnect = useCallback( async () => {
		if ( isConnecting || authState.isAuthenticated ) {
			return;
		}

		setIsConnecting( true );

		try {
			const response = await getAuthAPI();
			// SendJson merges data at root level - so auth_url is at root.
			if ( response?.success && response?.auth_url ) {
				openAuthPopup( response.auth_url );
			} else {
				setIsConnecting( false );
			}
		} catch ( error ) {
			setIsConnecting( false );
		}
	}, [ isConnecting, authState.isAuthenticated, openAuthPopup ] );

	return {
		isAuthenticated: authState.isAuthenticated,
		email: authState.email,
		isConnecting,
		handleConnect,
	};
};

export default useAdminAuth;
