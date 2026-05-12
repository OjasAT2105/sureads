import { cn } from '@/shared/utils/helpers';
import { useEffect, useState } from '@wordpress/element';

const PieChart = ( { data, dataKey, onHover, className, ...props } ) => {
	const [ isAnimated, setIsAnimated ] = useState( false );
	const [ activeSegment, setActiveSegment ] = useState( null );

	useEffect( () => {
		// Trigger animation on mount
		const timer = setTimeout( () => setIsAnimated( true ), 100 );
		return () => clearTimeout( timer );
	}, [] );

	// Calculate total
	const total =
		data && data.length > 0
			? data.reduce( ( sum, item ) => sum + ( item[ dataKey ] || 0 ), 0 )
			: 0;

	// Calculate percentages and positions for pie slices
	let cumulativePercentage = 0;

	const chartData = data.map( ( item ) => {
		const percentage = ( item[ dataKey ] / total ) * 100;
		const strokeDasharray = `${ percentage } ${ 100 - percentage }`;
		const strokeDashoffset = -cumulativePercentage;
		cumulativePercentage += percentage;

		return {
			...item,
			percentage,
			strokeDasharray,
			strokeDashoffset,
		};
	} );

	const handleMouseEnter = ( item, index ) => {
		setActiveSegment( index );
		if ( onHover ) {
			onHover( item );
		}
	};

	const handleMouseLeave = () => {
		setActiveSegment( null );
		if ( onHover ) {
			onHover( null );
		}
	};

	return (
		<div
			className={ cn(
				'flex items-center justify-center w-full h-full',
				className
			) }
			{ ...props }
		>
			<div className="relative w-full h-full max-w-full max-h-full">
				<svg
					width="100%"
					height="100%"
					viewBox="0 0 42 42"
					className="transform -rotate-90"
				>
					{ /* Background circle with subtle shadow */ }
					<circle
						cx="21"
						cy="21"
						r="15.915"
						fill="transparent"
						stroke="#e5e7eb"
						strokeWidth="7"
					/>
					{ /* Data slices with animation */ }
					{ chartData.map( ( item, index ) => (
						<circle
							key={ index }
							cx="21"
							cy="21"
							r="15.915"
							fill="transparent"
							stroke={ item.fill }
							strokeWidth={ activeSegment === index ? '8' : '7' }
							strokeDasharray={
								isAnimated ? item.strokeDasharray : '0 100'
							}
							strokeDashoffset={ item.strokeDashoffset }
							className="transition-all duration-700 ease-out cursor-pointer"
							style={ {
								filter:
									activeSegment === index
										? 'drop-shadow(0 0 6px rgba(0,0,0,0.3))'
										: 'none',
								opacity:
									activeSegment === null ||
									activeSegment === index
										? 1
										: 0.5,
							} }
							onMouseEnter={ () =>
								handleMouseEnter( item, index )
							}
							onMouseLeave={ handleMouseLeave }
						/>
					) ) }
				</svg>
			</div>
		</div>
	);
};

export default PieChart;
