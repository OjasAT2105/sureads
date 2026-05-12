import { useState, useEffect } from '@wordpress/element';

/**
 * Hook for managing localStorage values with React state
 *
 * @param {string} key          - localStorage key
 * @param {*}      initialValue - Initial value if key doesn't exist
 * @return {Array} [storedValue, setValue] - State and setter function
 */
export const useLocalStorage = ( key, initialValue ) => {
	// State to store our value
	// Pass initial state function to useState so logic is only executed once
	const [ storedValue, setStoredValue ] = useState( () => {
		try {
			const item = window.localStorage.getItem( key );
			return item ? JSON.parse( item ) : initialValue;
		} catch ( error ) {
			return initialValue;
		}
	} );

	// Return a wrapped version of useState's setter function that
	// persists the new value to localStorage
	const setValue = ( value ) => {
		try {
			// Allow value to be a function so we have same API as useState
			const valueToStore =
				value instanceof Function ? value( storedValue ) : value;
			setStoredValue( valueToStore );
			window.localStorage.setItem( key, JSON.stringify( valueToStore ) );
		} catch ( error ) {}
	};

	// Listen for changes to the localStorage key from other tabs/windows
	useEffect( () => {
		const handleStorageChange = ( e ) => {
			if ( e.key === key && e.newValue !== null ) {
				try {
					setStoredValue( JSON.parse( e.newValue ) );
				} catch ( error ) {}
			}
		};

		window.addEventListener( 'storage', handleStorageChange );
		return () =>
			window.removeEventListener( 'storage', handleStorageChange );
	}, [ key ] );

	return [ storedValue, setValue ];
};

export default useLocalStorage;
