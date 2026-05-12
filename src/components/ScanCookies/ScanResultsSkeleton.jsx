import { Skeleton } from '@bsf/force-ui';

/**
 * ScanResultsSkeleton component to display loading skeleton for scan results.
 *
 * @param {Object} props       - Component props
 * @param {number} props.count - Number of skeleton cards to show
 * @return {JSX.Element} The ScanResultsSkeleton component
 */
const ScanResultsSkeleton = ( { count = 5 } ) => {
	return (
		<div className="space-y-4">
			{ [ ...Array( count ) ].map( ( _, index ) => (
				<div
					key={ index }
					className="bg-white border border-border-subtle rounded-lg p-4"
				>
					<div className="flex items-center justify-between">
						<div className="flex-1 space-y-2">
							<Skeleton className="h-5 w-32" />
							<Skeleton className="h-4 w-24" />
						</div>
					</div>
				</div>
			) ) }
		</div>
	);
};

export default ScanResultsSkeleton;
