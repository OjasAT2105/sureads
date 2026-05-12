import { Skeleton } from '@bsf/force-ui';

/**
 * BannerLayoutSkeleton component to display loading skeleton for the banner layout page.
 * @return {JSX.Element} The BannerLayoutSkeleton component.
 */
const BannerLayoutSkeleton = () => {
	return (
		<>
			{ /* Logo - label + file input (space-y-1.5 matches real component) */ }
			<div className="space-y-1.5">
				<Skeleton className="h-5 w-10" />
				<Skeleton className="h-10 w-full rounded-md" />
			</div>

			{ /* Banner Type - label (inline-block mb-3) + RadioButton.Group (grid gap-3, 2 items) */ }
			<div>
				<Skeleton className="h-5 w-24 mb-3" />
				<div className="grid grid-cols-[repeat(2,max-content)] gap-3">
					{ /* RadioButton.Button: borderOn + size="sm" → outline rounded-md, pl-3.5 pr-2.5 py-2.5 */ }
					<Skeleton className="h-[42px] w-[155px] rounded-md" />
					<Skeleton className="h-[42px] w-[170px] rounded-md" />
				</div>
			</div>

			{ /* Banner Width - label (inline-block mb-3) + input w-36 with px suffix */ }
			<div>
				<Skeleton className="h-5 w-28 mb-3" />
				<Skeleton className="h-10 w-36 rounded-md" />
			</div>

			{ /* Position - label (inline-block mb-3) + RadioButton.Group (grid gap-3, 4 items) */ }
			<div>
				<Skeleton className="h-5 w-16 mb-3" />
				<div className="grid grid-cols-[repeat(4,max-content)] gap-3">
					<Skeleton className="h-[42px] w-[130px] rounded-md" />
					<Skeleton className="h-[42px] w-[150px] rounded-md" />
					<Skeleton className="h-[42px] w-[140px] rounded-md" />
					<Skeleton className="h-[42px] w-[100px] rounded-md" />
				</div>
			</div>

			{ /* Banner Animation - label (inline-block mb-3) + RadioButton.Group (grid gap-3, 2 items) */ }
			<div>
				<Skeleton className="h-5 w-36 mb-3" />
				<div className="grid grid-cols-[repeat(2,max-content)] gap-3">
					<Skeleton className="h-[42px] w-[90px] rounded-md" />
					<Skeleton className="h-[42px] w-[90px] rounded-md" />
				</div>
			</div>

			{ /* Color Palette - label (inline-block mb-1) + swatches (flex gap-3 mt-3)
			     Each swatch: p-2.5 rounded-lg border, contains two w-3.5 h-3.5 circles with gap-1 */ }
			<div>
				<Skeleton className="h-5 w-36 mb-1" />
				<div className="flex gap-3 mt-3 flex-wrap">
					{ [ ...Array( 8 ) ].map( ( _, index ) => (
						<Skeleton
							key={ index }
							className="h-[34px] w-[46px] rounded-lg"
						/>
					) ) }
				</div>
			</div>

			{ /* ButtonOrder - space-y-2, label (inline-block mb-3) + 4 outline buttons (flex gap-3) + help text */ }
			<div className="space-y-2">
				<Skeleton className="h-5 w-24 mb-3" />
				<div className="flex items-center gap-3">
					<Skeleton className="h-10 w-[80px] rounded-md" />
					<Skeleton className="h-10 w-[105px] rounded-md" />
					<Skeleton className="h-10 w-[125px] rounded-md" />
					<Skeleton className="h-10 w-[95px] rounded-md" />
				</div>
				<Skeleton className="h-4 w-56" />
			</div>

			{ /* ActionCard - flex justify-start gap-3 mt-6 mb-4, single Save button */ }
			<div className="flex justify-start gap-3 mt-6 mb-4">
				<Skeleton className="h-10 w-[70px] rounded-md" />
			</div>
		</>
	);
};

export default BannerLayoutSkeleton;
