import { createRoot } from '@wordpress/element';
import PublicApp from './PublicApp.jsx';
import '../utils/consentManager.js';

// Initialize React app when DOM is ready
document.addEventListener( 'DOMContentLoaded', function () {
	const container = document.getElementById( 'surecookie-public-root' );
	if ( container ) {
		const root = createRoot( container );
		root.render( <PublicApp /> );
	}
} );
