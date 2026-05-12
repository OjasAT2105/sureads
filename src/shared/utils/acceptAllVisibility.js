/**
 * Accept All button visibility helpers.
 *
 * Public settings arrive from `wp_localize_script`, which stringifies scalars
 * (PHP `false` → JS `""`, PHP `true` → JS `"1"`). Consumers must coerce
 * defensively rather than assume boolean — these helpers centralize that.
 */

/**
 * Resolve whether the Accept All button is enabled for the current settings.
 *
 * @param {Object} settings Public or admin settings object.
 * @return {boolean} True when the toggle resolves to truthy (`true`, `1`, or `"1"`); false otherwise.
 */
export const isAcceptAllVisible = ( settings ) => {
	const value = settings?.accept_all_enabled;
	if ( value === true || value === 1 || value === '1' ) {
		return true;
	}
	return false;
};

/**
 * Strip `accept_all` from a button order when the toggle is disabled.
 *
 * Accepts a comma-separated string or an array of button keys.
 *
 * @param {string|string[]} order                    Stored button order.
 * @param {Object}          options
 * @param {boolean}         options.acceptAllEnabled
 * @return {string[]} Ordered list of button keys.
 */
export const filterButtonOrder = ( order, { acceptAllEnabled } ) => {
	const list = Array.isArray( order )
		? order.slice()
		: String( order || '' )
			.split( ',' )
			.map( ( entry ) => entry.trim() )
			.filter( Boolean );
	return acceptAllEnabled
		? list
		: list.filter( ( key ) => key !== 'accept_all' );
};
