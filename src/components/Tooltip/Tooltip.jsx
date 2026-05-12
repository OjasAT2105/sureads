import { Tooltip as FUITooltip } from '@bsf/force-ui';
import { useEffect, useState } from '@wordpress/element';

/**
 * @typedef {Omit<import('react').ComponentProps<typeof FUITooltip>, 'arrow' | 'tooltipPortalRoot'>} TooltipProps Tooltip properties type.
 */

/**
 * Tooltip component wrapper.
 *
 * @param { TooltipProps } props - Tooltip properties
 * @return {JSX.Element} Tooltip component
 */
const Tooltip = ( props ) => {
	const [ rootElement, setRootElement ] = useState( null );

	useEffect( () => {
		setRootElement( document.querySelector( '.surecookie-styles' ) );
	}, [] );

	if ( ! rootElement ) {
		return false;
	}

	return <FUITooltip { ...props } arrow tooltipPortalRoot={ rootElement } />;
};

export default Tooltip;
