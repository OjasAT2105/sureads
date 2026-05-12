import { useRef, useState, cloneElement } from '@wordpress/element';
import Tooltip from './Tooltip';
import { cn } from '@/shared';

/**
 * HOC that wraps children with tooltip only if content is truncated.
 *
 * @param {import('./Tooltip').TooltipProps} props - Component props
 * @return {JSX.Element} Children with or without tooltip based on truncation
 */
const ShowTruncatedText = ( { className, ...props } ) => {
	const targetRef = useRef( null );
	const [ isTruncated, setIsTruncated ] = useState( false );

	const checkTruncation = () => {
		if ( targetRef.current ) {
			const element = targetRef.current;
			const truncated = element.scrollWidth > element.offsetWidth;
			setIsTruncated( truncated );
		}
	};

	// Clone child element and attach ref
	const childWithRef = cloneElement( props.children, {
		ref: targetRef,
		onMouseEnter: checkTruncation,
	} );

	// If truncated, wrap with Tooltip
	if ( isTruncated ) {
		return (
			<Tooltip className={ cn( 'z-999999', className ) } { ...props }>
				{ childWithRef }
			</Tooltip>
		);
	}

	// If not truncated, return children without tooltip
	return childWithRef;
};

export default ShowTruncatedText;
