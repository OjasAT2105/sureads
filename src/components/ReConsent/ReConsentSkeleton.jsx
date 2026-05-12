import { Skeleton } from '@bsf/force-ui';

/**
 * ReConsentSkeleton component to display loading skeleton for the re-consent page.
 * @return {JSX.Element} The ReConsentSkeleton component.
 */
const ReConsentSkeleton = () => {
	return (
		<>
			{ /* Button Label - space-y-2, label + input + help text */ }
			<div className="space-y-2">
				<Skeleton className="h-5 w-24" />
				<Skeleton className="h-10 w-full rounded-md" />
				<Skeleton className="h-5 w-72" />
			</div>

			{ /* Tabs section - space-y-4 */ }
			<div className="space-y-4">
				{ /* Tabs.Group: w-full, variant="rounded" → rounded-md p-1 ring-1, size="md" → gap-1
				     Each Tabs.Tab: px-3.5 py-1.5 text-base rounded-md */ }
				<div className="flex gap-1 p-1 rounded-md ring-1 ring-border-subtle w-full">
					<Skeleton className="h-8 flex-1 rounded-md" />
					<Skeleton className="h-8 flex-1 rounded-md" />
				</div>

				{ /* Menu Level tab content - space-y-4 */ }
				<div className="space-y-4">
					{ /* Description paragraph - long text wrapping 2 lines */ }
					<div className="space-y-1">
						<Skeleton className="h-5 w-full" />
						<Skeleton className="h-5 w-3/4" />
					</div>

					{ /* Select Menu - space-y-2, label + select */ }
					<div className="space-y-2">
						<Skeleton className="h-5 w-24" />
						<Skeleton className="h-10 w-full rounded-md" />
					</div>
				</div>
			</div>

			{ /* ActionCard - flex justify-start gap-3 mt-6 mb-4, single Save button */ }
			<div className="flex justify-start gap-3 mt-6 mb-4">
				<Skeleton className="h-10 w-[70px] rounded-md" />
			</div>
		</>
	);
};

export default ReConsentSkeleton;
