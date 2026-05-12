import { Skeleton } from '@bsf/force-ui';

/**
 * BlockingSettingsSkeleton component to display loading skeleton for the banner content page.
 * @return {JSX.Element} The BlockingSettingsSkeleton component.
 */
const BlockingSettingsSkeleton = () => {
	return (
		<>
			{ /* Enable Cookie Banner - switch toggle left, label right */ }
			<div className="flex items-center justify-between">
				<div className="inline-flex items-start gap-3 w-full">
					<Skeleton className="w-10 h-5 rounded-full shrink-0" />
					<div className="space-y-1 w-full">
						<Skeleton className="h-5 w-40" />
						<Skeleton className="h-5 w-full" />
						<Skeleton className="h-5 w-20" />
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

export default BlockingSettingsSkeleton;
