import domReady from '@wordpress/dom-ready';
import { createRoot, StrictMode } from '@wordpress/element';
import App from './App';
import { HashRouter } from 'react-router-dom';

domReady( () => {
	let rootElement = document.getElementById( 'surecookie-admin-root' );

	if ( ! rootElement ) {
		const contentArea = document.getElementById( 'wpcontent' );

		if ( ! contentArea ) {
			return;
		}

		const newRootElement = document.createElement( 'div' );
		newRootElement.id = 'surecookie-admin-root';
		contentArea.prepend( newRootElement );
		rootElement = newRootElement;
	}

	const root = createRoot( rootElement );

	if ( ! root ) {
		return;
	}

	root.render(
		<StrictMode>
			<HashRouter>
				<App />
			</HashRouter>
		</StrictMode>
	);
} );
