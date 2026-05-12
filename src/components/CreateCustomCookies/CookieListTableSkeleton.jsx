import { __ } from '@wordpress/i18n';
import { Skeleton, Table } from '@bsf/force-ui';

const CookieListTableSkeleton = ( { rows = 5 } ) => {
	return (
		<Table>
			<Table.Head>
				<Table.HeadCell>
					<Skeleton className="h-4 w-16" />
				</Table.HeadCell>
				<Table.HeadCell>
					<Skeleton className="h-4 w-20" />
				</Table.HeadCell>
				<Table.HeadCell className="w-[15%]">
					<Skeleton className="h-4 w-20" />
				</Table.HeadCell>
				<Table.HeadCell className="w-[15%]">
					<Skeleton className="h-4 w-20" />
				</Table.HeadCell>
				<Table.HeadCell className="w-32">
					<Skeleton className="h-4 w-24" />
				</Table.HeadCell>
				<Table.HeadCell className="w-[10%]">
					<Skeleton className="h-4 w-12" />
				</Table.HeadCell>
				<Table.HeadCell className="w-[10%] text-right">
					<span className="sr-only">
						{ __( 'Actions', 'surecookie' ) }
					</span>
				</Table.HeadCell>
			</Table.Head>
			<Table.Body>
				{ Array.from( { length: rows } ).map( ( _, index ) => (
					<Table.Row key={ index }>
						<Table.Cell>
							<Skeleton className="h-4 w-24" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton className="h-4 w-20" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton className="h-4 w-20" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton className="h-4 w-24" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton className="h-4 w-10" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton className="h-6 w-16 rounded-full" />
						</Table.Cell>
						<Table.Cell>
							<div className="flex justify-end gap-2">
								<Skeleton className="h-6 w-6 rounded" />
								<Skeleton className="h-6 w-6 rounded" />
							</div>
						</Table.Cell>
					</Table.Row>
				) ) }
			</Table.Body>
		</Table>
	);
};

export default CookieListTableSkeleton;
