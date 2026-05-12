import { createContext, useContext } from '@wordpress/element';

/**
 * Settings Context for admin panel
 * Provides settings state and methods to all child components
 */
export const SettingsContext = createContext();

/**
 * Hook to use settings context
 *
 * @return {Object} Settings context value
 * @throws {Error} If used outside SettingsProvider
 */
export const useSettings = () => {
	const context = useContext( SettingsContext );
	if ( ! context ) {
		throw new Error( 'useSettings must be used within a SettingsProvider' );
	}
	return context;
};

export default SettingsContext;
