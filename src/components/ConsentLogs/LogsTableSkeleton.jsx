import { __ } from '@wordpress/i18n';
import { Skeleton, Table } from '@bsf/force-ui';

/**
 * LogsTableSkeleton component to display loading skeleton for the logs table.
 * @param {Object}  props                  - Component props
 * @param {number}  [props.count]          - Number of skeleton rows to show
 * @param {boolean} [props.showCheckbox]   - Whether to show the checkbox column
 * @param {boolean} [props.showPagination] - Whether to show the pagination footer
 * @return {JSX.Element} The LogsTableSkeleton component
 */
const LogsTableSkeleton = ( {
	count,
	showCheckbox = true,
	showPagination = true,
} ) => {
	return (
		<Table>
			<Table.Head>
				{ showCheckbox && (
					<Table.HeadCell>
						<Skeleton className="h-4 w-4" />
					</Table.HeadCell>
				) }
				<Table.HeadCell>
					<Skeleton className="h-4 w-24" />
				</Table.HeadCell>
				<Table.HeadCell>
					<Skeleton className="h-4 w-24" />
				</Table.HeadCell>
				<Table.HeadCell>
					<Skeleton className="h-4 w-24" />
				</Table.HeadCell>
				<Table.HeadCell>
					<Skeleton className="h-4 w-16" />
				</Table.HeadCell>
				<Table.HeadCell className="text-right">
					<span className="sr-only">
						{ __( 'Actions', 'surecookie' ) }
					</span>
				</Table.HeadCell>
			</Table.Head>
			<Table.Body>
				{ [ ...Array( count ) ].map( ( _, index ) => (
					<Table.Row key={ index }>
						{ showCheckbox && (
							<Table.Cell>
								<Skeleton className="h-4 w-4" />
							</Table.Cell>
						) }
						<Table.Cell>
							<Skeleton className="h-4 w-32" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton className="h-6 w-28 rounded" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton className="h-4 w-24" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton className="h-6 w-20 rounded-full" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton className="ml-auto h-4 w-16" />
						</Table.Cell>
					</Table.Row>
				) ) }
			</Table.Body>
			{ showPagination && (
				<Table.Footer>
					<div className="flex items-center justify-between">
						<Skeleton className="h-5 w-12" />
						<Skeleton className="h-8 w-1/4" />
					</div>
				</Table.Footer>
			) }
		</Table>
	);
};

export default LogsTableSkeleton;
