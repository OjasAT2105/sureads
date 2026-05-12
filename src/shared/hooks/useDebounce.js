import { useState, useEffect } from '@wordpress/element';

/**
 * Custom hook to debounce a value.
 *
 * @param {*}      value - The value to debounce.
 * @param {number} delay - The debounce delay in milliseconds.
 * @return {*} The debounced value.
 */
const useDebounce = ( value, delay = 300 ) => {
	const [ debouncedValue, setDebouncedValue ] = useState( value );

	useEffect( () => {
		const handler = setTimeout( () => {
			setDebouncedValue( value );
		}, delay );

		return () => {
			clearTimeout( handler );
		};
	}, [ value, delay ] );

	return debouncedValue;
};

export default useDebounce;
