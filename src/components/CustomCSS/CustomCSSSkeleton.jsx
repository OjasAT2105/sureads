import { Skeleton } from '@bsf/force-ui';

/**
 * CustomCSSSkeleton component to display loading skeleton for the custom CSS page.
 * @return {JSX.Element} The CustomCSSSkeleton component.
 */
const CustomCSSSkeleton = () => {
	return (
		<>
			{ /* CSS Code Editor - label + reset button + editor + help text */ }
			<div className="space-y-2">
				<div className="flex items-center justify-between">
					<Skeleton className="h-5 w-28" />
					<Skeleton className="h-8 w-8 rounded-md" />
				</div>
				<Skeleton className="h-96 w-full rounded-md" />
				<Skeleton className="h-5 w-full" />
				<Skeleton className="h-5 w-96" />
			</div>

			{ /* Quick Tips card */ }
			<div className="p-4 bg-background-secondary border border-border-subtle rounded-lg space-y-1.5">
				<Skeleton className="h-5 w-28" />
				<div className="ml-3 space-y-1">
					<Skeleton className="h-5 w-full" />
					<Skeleton className="h-5 w-3/4" />
					<Skeleton className="h-5 w-2/3" />
					<Skeleton className="h-5 w-3/4" />
					<Skeleton className="h-5 w-2/3" />
				</div>
			</div>

			{ /* ActionCard - Save button aligned left */ }
			<div className="flex justify-start gap-3 mt-6 mb-4">
				<Skeleton className="h-10 w-16 rounded-md" />
			</div>
		</>
	);
};

export default CustomCSSSkeleton;
