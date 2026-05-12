import { createContext, useContext } from '@wordpress/element';

/**
 * Consent Context for public-facing cookie consent
 * Provides consent state and methods to all child components
 */
export const ConsentContext = createContext();

/**
 * Hook to use consent context
 *
 * @return {Object} Consent context value
 * @throws {Error} If used outside ConsentProvider
 */
export const useConsent = () => {
	const context = useContext( ConsentContext );
	if ( ! context ) {
		throw new Error( 'useConsent must be used within a ConsentProvider' );
	}
	return context;
};

export default ConsentContext;
