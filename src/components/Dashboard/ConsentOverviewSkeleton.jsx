import { Container, Skeleton } from '@bsf/force-ui';

/**
 * Consent Overview Section Skeleton component to display a skeleton loader.
 * @return {JSX.Element} The Consent Overview Skeleton component.
 */
const ConsentOverviewSkeleton = () => {
	return (
		<Container
			className="w-full bg-background-primary rounded-xl border border-border-subtle border-solid p-4 shadow-sm gap-4"
			containerType="flex"
			direction="column"
		>
			<Container className="p-1" align="center" justify="between">
				<Skeleton className="h-6 w-24" />
			</Container>

			<Container
				containerType="grid"
				cols={ { sm: 1, lg: 2 } }
				className="w-full gap-1 auto-rows-auto relative p-1 before:content-[''] before:block before:w-full before:h-full before:absolute before:top-0 before:left-0 before:bg-background-secondary before:rounded-lg"
			>
				<Container.Item className="relative w-full h-full">
					<div className="bg-background-primary rounded-md p-4 shadow-sm w-full h-full flex items-center gap-4">
						<Skeleton className="h-28 w-28 rounded-full shrink-0" />
						<div className="flex flex-col gap-2 flex-1">
							<Skeleton className="h-4 w-full" />
							<Skeleton className="h-4 w-3/4" />
							<Skeleton className="h-4 w-1/2" />
						</div>
					</div>
				</Container.Item>

				<Container.Item className="relative w-full h-full">
					<div className="bg-background-primary rounded-md p-3 shadow-sm w-full h-full flex flex-col justify-between gap-4">
						<div className="flex justify-between items-center py-1.5">
							<Skeleton className="h-5 w-5 rounded" />
							<Skeleton className="h-5 w-16 rounded-full" />
						</div>
						<div className="space-y-2">
							<Skeleton className="h-4 w-1/3" />
							<Skeleton className="h-4 w-full" />
						</div>
						<Skeleton className="h-7 w-20 rounded" />
					</div>
				</Container.Item>
			</Container>
		</Container>
	);
};

export default ConsentOverviewSkeleton;
