import {
	createContext,
	useCallback,
	useContext,
	useRef,
	useSyncExternalStore,
} from '@wordpress/element';

/**
 * @typedef {Object} StoreData
 * @property {function(): Object}                                 get          - Gets the current state.
 * @property {function(function(Object): void): function(): void} subscribe    - Subscribes to state changes.
 * @property {function(Object): void}                             set          - Sets the state.
 * @property {Object}                                             initialState - The initial state.
 */

/**
 * @typedef {Array<Object, function(function(Object): Object): void>} Store Store data with dispatch function.
 */

/**
 * Creates a store for any purpose.
 *
 * @param {Object}                           initialState Optional initial state.
 * @param {function(Object, Object): Object} reducer      Optional reducer function.
 * @return {{StoreProvider: function({children: import('react').ReactNode}): import('react').ReactNode, useStore: function(function(Object): Object): Store}} returns the store
 */
const createStore = ( initialState = {}, reducer ) => {
	/**
	 * Store data.
	 *
	 * @return {StoreData} returns the store data
	 */
	const useStoreData = () => {
		const store = useRef( initialState );
		const subscribers = useRef( new Set() );

		const get = useCallback( () => store.current, [] );

		const subscribe = useCallback( ( callback ) => {
			subscribers.current.add( callback );
			return () => {
				subscribers.current.delete( callback );
			};
		}, [] );

		const set = useCallback( ( value ) => {
			if ( reducer ) {
				store.current = reducer( store.current, value );
			} else {
				store.current = {
					...store.current,
					...value,
				};
			}
			subscribers.current.forEach( ( callback ) => callback() );
		}, [] );

		return {
			get,
			subscribe,
			set,
			initialState,
		};
	};

	const StoreContext = createContext( null );
	const StoreProvider = ( { children } ) => {
		const store = useStoreData();
		return (
			<StoreContext.Provider value={ store }>
				{ children }
			</StoreContext.Provider>
		);
	};

	/**
	 * Hook to get the store data and dispatch function.
	 *
	 * @param {function(Object): Object} selector Optional selector function.
	 * @return {Store} Store data with dispatch function.
	 */
	const useStore = ( selector ) => {
		const store = useContext( StoreContext );

		if ( ! store ) {
			throw new Error( 'Store Not found' );
		}

		const storeData = useSyncExternalStore(
			store.subscribe,
			selector ? () => selector( store.get() ) : store.get,
			selector ? () => selector( store.initialState ) : store.initialState
		);

		return [ storeData, store.set ];
	};

	return {
		StoreProvider,
		useStore,
	};
};

export default createStore;
