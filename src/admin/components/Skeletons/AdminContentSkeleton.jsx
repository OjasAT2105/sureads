import { Skeleton } from '@bsf/force-ui';

const AdminContentSkeleton = () => {
	return (
		<div className="w-full min-h-[calc(100vh-64px)] bg-background-secondary">
			<main className="w-full">
				<div className="space-y-6 mx-auto w-full">
					{ /* Header area */ }
					<div className="flex items-center justify-between mb-8">
						<div className="space-y-2">
							<Skeleton className="w-64 h-8 rounded-md" />
							<Skeleton className="w-48 h-4 rounded-md" />
						</div>
					</div>

					{ /* Content Cards */ }
					{ [ 1, 2, 3 ].map( ( i ) => (
						<div
							key={ i }
							className="bg-white p-6 rounded-xl border border-border-subtle shadow-sm space-y-4"
						>
							<div className="space-y-2">
								<Skeleton className="w-1/4 h-6 rounded-md" />
								<Skeleton className="w-3/4 h-4 rounded-md" />
							</div>
							<div className="pt-2">
								<Skeleton className="w-full h-32 rounded-md" />
							</div>
						</div>
					) ) }
				</div>
			</main>
		</div>
	);
};

export default AdminContentSkeleton;
