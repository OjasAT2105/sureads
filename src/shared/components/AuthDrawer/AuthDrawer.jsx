import { __ } from '@wordpress/i18n';
import { Drawer, Container, toast } from '@bsf/force-ui';
import AuthScreen from '../AuthScreen';
import { getAuthAPI } from '@/admin/services/api';
import { useAuthPolling } from '@/shared/hooks';
import { getSureCookieLink } from '@/shared/utils/constants';

const LEARN_MORE_URL = getSureCookieLink( 'auth_drawer_learn_more', 'docs/' );

/**
 * Authentication Drawer Component
 * Reusable drawer that handles authentication flow
 * Shows AuthScreen and manages authentication state
 *
 * @param {Object}   props               - Component props
 * @param {boolean}  props.open          - Drawer open state
 * @param {Function} props.setOpen       - Callback to set drawer open state
 * @param {Function} props.onAuthSuccess - Callback when authentication succeeds
 * @return {JSX.Element} AuthDrawer component
 */
const AuthDrawer = ( { open, setOpen, onAuthSuccess } ) => {
	const handleAuthSuccess = () => {
		// Update global state.
		if ( window?.surecookieAdminData ) {
			window.surecookieAdminData.ai_authenticated = true;
		}
		toast.success( __( 'Connected successfully!', 'surecookie' ) );
		setOpen( false );
		if ( typeof onAuthSuccess === 'function' ) {
			onAuthSuccess();
		}
	};

	const { openAuthPopup } = useAuthPolling( handleAuthSuccess );

	const handleGetStarted = async () => {
		try {
			const response = await getAuthAPI();

			if ( ! response?.success ) {
				throw new Error(
					response?.message ||
						__( 'Authentication failed', 'surecookie' )
				);
			}

			// Check auth_url at root level (SendJson merges at root).
			if ( response?.auth_url ) {
				openAuthPopup( response.auth_url );
				return;
			}

			// Already authenticated - update state and close drawer silently.
			if ( response?.is_authenticated ) {
				if ( window?.surecookieAdminData ) {
					window.surecookieAdminData.ai_authenticated = true;
					if ( response?.email ) {
						window.surecookieAdminData.ai_auth_email =
							response.email;
					}
				}
				setOpen( false );
				if ( typeof onAuthSuccess === 'function' ) {
					onAuthSuccess();
				}
				return;
			}

			// Fallback: call handleAuthSuccess for backward compatibility.
			handleAuthSuccess();
		} catch ( err ) {
			toast.error(
				err?.message ||
					__(
						'An error occurred during authentication',
						'surecookie'
					)
			);
		}
	};

	const handleClose = () => {
		setOpen( false );
	};

	return (
		<Drawer
			exitOnEsc
			position="right"
			scrollLock
			setOpen={ handleClose }
			open={ open }
			className="z-999999"
			exitOnClickOutside
		>
			<Drawer.Panel>
				<Drawer.Header>
					<Container justify="between" className="gap-2">
						<Drawer.Title>
							{ __( 'Connect SureCookie', 'surecookie' ) }
						</Drawer.Title>
						<Drawer.CloseButton />
					</Container>
				</Drawer.Header>
				<Drawer.Body className="overflow-x-hidden space-y-3">
					<AuthScreen
						onClickLearnMore={ () =>
							window.open( LEARN_MORE_URL, '_blank', 'noopener' )
						}
						onClickGetStarted={ handleGetStarted }
					/>
				</Drawer.Body>
			</Drawer.Panel>
			<Drawer.Backdrop />
		</Drawer>
	);
};

export default AuthDrawer;
