import { EntityDrawer } from '@/shared/components';
import { __, _n, sprintf } from '@wordpress/i18n';
import { Text, Table } from '@bsf/force-ui';
import { ShowTruncatedText } from '../Tooltip';
import { cn } from '@/shared';

const COLUMNS = [
	{
		header: __( 'Name', 'surecookie' ),
		accessor: 'name',
		className: 'max-w-[160px]',
	},
	{
		header: __( 'Value', 'surecookie' ),
		accessor: 'value',
		className: 'max-w-[130px]',
	},
	{
		header: __( 'Domain', 'surecookie' ),
		accessor: 'domain',
		className: 'max-w-[130px]',
	},
	{
		header: __( 'Expires', 'surecookie' ),
		accessor: 'expires',
		className: 'max-w-[80px]',
	},
];

const CookieDetailsDrawer = ( { isOpen, setIsOpen, activeCategory } ) => {
	return (
		<EntityDrawer
			isOpen={ isOpen }
			setIsOpen={ setIsOpen }
			title={
				activeCategory?.name || __( 'Cookie Details', 'surecookie' )
			}
			description={ sprintf(
				// translators: %1$d number of cookies %2$s cookie string
				__( '%1$d %2$s', 'surecookie' ),
				activeCategory?.cookies.length,
				_n(
					'Cookie',
					'Cookies',
					activeCategory?.cookies?.length,
					'surecookie'
				)
			) }
			headerClassName="border-none space-y-0.5"
			panelClassName="w-full max-w-2xl"
			bodyClassName="[&>div]:border w-full cookie-details-drawer"
		>
			{ activeCategory?.cookies && activeCategory.cookies.length > 0 ? (
				<Table>
					<Table.Head className="border-b">
						{ COLUMNS.map( ( column ) => (
							<Table.HeadCell key={ column.accessor }>
								{ column.header }
							</Table.HeadCell>
						) ) }
					</Table.Head>
					<Table.Body className="divide-y">
						{ activeCategory.cookies.map( ( cookie ) => (
							<Table.Row key={ cookie.id } value={ cookie }>
								{ COLUMNS.map( ( column ) => (
									<Table.Cell
										key={ column.accessor }
										className="py-2.5"
									>
										<ShowTruncatedText
											placement="top"
											content={
												cookie[ column.accessor ]
											}
										>
											<Text
												as="span"
												size={ 14 }
												weight={ 400 }
												color="secondary"
												className={ cn(
													'truncate inline-block',
													column.className
												) }
											>
												{ cookie[ column.accessor ] }
											</Text>
										</ShowTruncatedText>
									</Table.Cell>
								) ) }
							</Table.Row>
						) ) }
					</Table.Body>
				</Table>
			) : (
				<div className="py-4 text-center rounded-md">
					<Text color="tertiary">
						{ __(
							'No cookies found in this category.',
							'surecookie'
						) }
					</Text>
				</div>
			) }
		</EntityDrawer>
	);
};

export default CookieDetailsDrawer;
