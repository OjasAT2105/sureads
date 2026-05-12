import { Skeleton } from '@bsf/force-ui';

/**
 * SwitchSkeleton - renders a skeleton placeholder for a switch toggle row.
 *
 * @param {Object} props                  - Component props.
 * @param {string} props.headingWidth     - Tailwind width class for the heading skeleton.
 * @param {string} props.descriptionWidth - Tailwind width class for the description skeleton.
 * @return {JSX.Element} The SwitchSkeleton component.
 */
const SwitchSkeleton = ( { headingWidth, descriptionWidth } ) => (
	<div className="flex items-center justify-between">
		<div className="inline-flex items-start gap-3">
			<Skeleton className="w-10 h-5 rounded-full shrink-0" />
			<div className="space-y-1">
				<Skeleton className={ `h-5 ${ headingWidth }` } />
				<Skeleton className={ `h-4 ${ descriptionWidth }` } />
			</div>
		</div>
	</div>
);

/**
 * CookieSettingsSkeleton component to display loading skeleton for the cookie settings page.
 * @return {JSX.Element} The CookieSettingsSkeleton component.
 */
const CookieSettingsSkeleton = () => {
	return (
		<>
			{ /* Consent Duration (in days) - label + input + help text */ }
			<div className="space-y-1.5">
				<Skeleton className="h-5 w-52" />
				<Skeleton className="h-10 w-full rounded-md" />
				<Skeleton className="h-4 w-[28rem]" />
			</div>

			{ /* Enable Consent Logging */ }
			<SwitchSkeleton headingWidth="w-44" descriptionWidth="w-[26rem]" />

			{ /* Clear Logs After - label + select + help text */ }
			<div className="space-y-1.5">
				<Skeleton className="h-5 w-28" />
				<Skeleton className="h-10 w-full rounded-md" />
				<Skeleton className="h-4 w-80" />
			</div>

			{ /* SureCookie Admin Menu */ }
			<SwitchSkeleton headingWidth="w-48" descriptionWidth="w-[28rem]" />

			{ /* Hide SureCookie Branding */ }
			<SwitchSkeleton headingWidth="w-44" descriptionWidth="w-[32rem]" />

			{ /* Delete Data on Uninstall */ }
			<SwitchSkeleton headingWidth="w-40" descriptionWidth="w-[36rem]" />

			{ /* Contribute to SureCookie */ }
			<SwitchSkeleton headingWidth="w-44" descriptionWidth="w-[36rem]" />

			{ /* ActionCard - Save button */ }
			<div className="flex justify-start gap-3 mt-6 mb-4">
				<Skeleton className="h-10 w-16 rounded-md" />
			</div>
		</>
	);
};

export default CookieSettingsSkeleton;
