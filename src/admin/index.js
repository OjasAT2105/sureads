import { createRoot } from '@wordpress/element';
import { toast } from '@bsf/force-ui';
import AdminApp from './AdminApp.jsx';
import { useSettings } from '@/contexts/SettingsContext';
import { updateGlobalAuthState } from '@/shared/hooks/useAdminAuth';
import './admin.scss';

// Expose toast globally for Pro plugin to use (same @bsf/force-ui instance).
if ( window && ! window?.toast ) {
	window.toast = toast;
}

// Cross-bundle bridge for the Pro plugin.
// IMPORTANT: Both free and pro bundles MUST share the same React instance
// via wp.element. A duplicate React copy (e.g. from a bundler misconfiguration)
// will cause "Invalid hook call" errors when Pro consumes shared hooks.
window.surecookieAdminExtensions = window.surecookieAdminExtensions || {};
window.surecookieAdminExtensions.hooks = {
	...( window.surecookieAdminExtensions.hooks || {} ),
	useSettings,
};
window.surecookieAdminExtensions.updateGlobalAuthState = updateGlobalAuthState;

// Initialize React app when DOM is ready
document.addEventListener( 'DOMContentLoaded', function () {
	const container = document.getElementById( 'surecookie-admin-root' );
	if ( container ) {
		const root = createRoot( container );
		root.render( <AdminApp /> );
	}
} );
