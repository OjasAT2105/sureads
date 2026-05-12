import { Skeleton } from '@bsf/force-ui';

/**
 * BannerContentSkeleton component to display loading skeleton for the banner content page.
 * @return {JSX.Element} The BannerContentSkeleton component.
 */
const BannerContentSkeleton = () => {
	return (
		<>
			{ /* Enable Cookie Banner - switch toggle left, label right */ }
			<div className="flex items-center justify-between">
				<div className="inline-flex items-start gap-3">
					<Skeleton className="w-10 h-5 rounded-full shrink-0" />
					<div className="space-y-1">
						<Skeleton className="h-5 w-40" />
						<Skeleton className="h-5 w-80" />
					</div>
				</div>
			</div>

			{ /* Banner Heading - label + input */ }
			<div className="space-y-1.5">
				<Skeleton className="h-5 w-28" />
				<Skeleton className="h-10 w-full rounded-md" />
			</div>

			{ /* Banner Message - label + textarea + help text */ }
			<div className="space-y-1.5">
				<Skeleton className="h-5 w-28" />
				<Skeleton className="h-24 w-full rounded-md" />
				<Skeleton className="h-5 w-80" />
			</div>

			{ /* Cookie Policy Page - label + select + help text */ }
			<div className="space-y-1.5">
				<Skeleton className="h-5 w-36" />
				<Skeleton className="h-10 w-full rounded-md" />
				<Skeleton className="h-5 w-96" />
			</div>

			{ /* Enable Accept All Button - switch toggle left, label right */ }
			<div className="flex items-center justify-between">
				<div className="inline-flex items-start gap-3">
					<Skeleton className="w-10 h-5 rounded-full shrink-0" />
					<div className="space-y-1">
						<Skeleton className="h-5 w-44" />
						<Skeleton className="h-5 w-72" />
					</div>
				</div>
			</div>

			{ /* ActionCard - Save button aligned left */ }
			<div className="flex justify-start gap-3 mt-6 mb-4">
				<Skeleton className="h-10 w-16 rounded-md" />
			</div>
		</>
	);
};

export default BannerContentSkeleton;
