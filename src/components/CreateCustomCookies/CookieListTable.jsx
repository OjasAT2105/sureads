import { __ } from '@wordpress/i18n';
import { Table, Badge, Button, Text } from '@bsf/force-ui';
import { Edit2, Trash2 } from 'lucide-react';
import { Tooltip } from '@/components';
import { cn } from '@/shared/utils/helpers';
import { ShowTruncatedText } from '@/components/Tooltip';

/**
 * CookieListTable component - displays list of all cookies (custom and scanned).
 *
 * @param {Object}   props            - The component props.
 * @param {Array}    props.cookies    - Array of cookies to display (custom + scanned).
 * @param {Array}    props.categories - Available categories for cookie display.
 * @param {Function} props.onEdit     - Callback when edit button is clicked.
 * @param {Function} props.onDelete   - Callback when delete button is clicked.
 * @return {JSX.Element} The cookie list component.
 */
const CookieListTable = ( { cookies, categories, onEdit, onDelete } ) => {
	/**
	 * Get actions available for a cookie based on its type.
	 * Scanned cookies can only be edited (category change), not deleted.
	 *
	 * @param {Object} cookie - The cookie object.
	 * @return {Array} Array of action objects.
	 */
	const getActionsForCookie = ( cookie ) => {
		const isScanned = cookie.type === 'scanned';

		const actions = [
			{
				icon: <Edit2 size={ 14 } />,
				label: isScanned
					? __( 'Change Category', 'surecookie' )
					: __( 'Edit', 'surecookie' ),
				onClick: () => onEdit( cookie ),
			},
		];

		// Only allow delete for custom cookies
		if ( ! isScanned ) {
			actions.push( {
				icon: <Trash2 size={ 14 } />,
				label: __( 'Delete', 'surecookie' ),
				onClick: () => onDelete( cookie ),
				destructive: true,
			} );
		}

		return actions;
	};

	return (
		<Table>
			<Table.Head>
				<Table.HeadCell>{ __( 'Name', 'surecookie' ) }</Table.HeadCell>
				<Table.HeadCell>
					{ __( 'Category', 'surecookie' ) }
				</Table.HeadCell>
				<Table.HeadCell className="w-[15%]">
					{ __( 'Provider', 'surecookie' ) }
				</Table.HeadCell>
				<Table.HeadCell className="w-[15%]">
					{ __( 'Domain', 'surecookie' ) }
				</Table.HeadCell>
				<Table.HeadCell className="w-32">
					{ __( 'Duration (Days)', 'surecookie' ) }
				</Table.HeadCell>
				<Table.HeadCell className="w-[10%]">
					{ __( 'Type', 'surecookie' ) }
				</Table.HeadCell>
				<Table.HeadCell className="w-[10%] text-right">
					<span className="sr-only">
						{ __( 'Actions', 'surecookie' ) }
					</span>
				</Table.HeadCell>
			</Table.Head>
			<Table.Body>
				{ cookies.map( ( cookie ) => {
					const category = categories.find(
						( cat ) => cat.id === cookie.category
					);
					const categoryName =
						category?.name || __( 'Uncategorized', 'surecookie' );
					const isScanned = cookie.type === 'scanned';
					const cookieActions = getActionsForCookie( cookie );

					return (
						<Table.Row
							key={ cookie.id }
							className="transition-colors duration-200"
						>
							<Table.Cell className="max-w-[100px]">
								<ShowTruncatedText
									placement="top"
									content={ cookie.name }
								>
									<Text
										size={ 14 }
										weight={ 500 }
										color="primary"
										className="truncate"
									>
										{ cookie.name }
									</Text>
								</ShowTruncatedText>
							</Table.Cell>
							<Table.Cell className="max-w-[100px]">
								<ShowTruncatedText
									placement="top"
									content={ categoryName }
								>
									<Text
										size={ 14 }
										color="secondary"
										className="truncate"
									>
										{ categoryName }
									</Text>
								</ShowTruncatedText>
							</Table.Cell>
							<Table.Cell className="max-w-[100px]">
								<ShowTruncatedText
									placement="top"
									content={ cookie.provider }
								>
									<Text
										size={ 14 }
										color="secondary"
										className="truncate"
									>
										{ cookie.provider || '-' }
									</Text>
								</ShowTruncatedText>
							</Table.Cell>
							<Table.Cell className="max-w-[100px]">
								<ShowTruncatedText
									placement="top"
									content={ cookie.domain }
								>
									<Text
										size={ 14 }
										color="secondary"
										className="truncate"
									>
										{ cookie.domain || '-' }
									</Text>
								</ShowTruncatedText>
							</Table.Cell>
							<Table.Cell>
								<Text
									size={ 14 }
									color="secondary"
									className="truncate"
								>
									{ cookie.duration || '-' }
								</Text>
							</Table.Cell>
							<Table.Cell>
								<Badge
									className="w-fit"
									size="sm"
									variant={ isScanned ? 'blue' : 'neutral' }
									label={
										isScanned
											? __( 'Scanned', 'surecookie' )
											: __( 'Custom', 'surecookie' )
									}
								/>
							</Table.Cell>
							<Table.Cell>
								<div className="flex justify-end gap-2">
									{ cookieActions.map( ( action, idx ) => (
										<Tooltip
											key={ idx }
											content={ action.label }
										>
											<Button
												className={ cn(
													'[&_svg]:size-3.5',
													! action?.destructive &&
														'text-icon-secondary'
												) }
												variant="ghost"
												size="xs"
												icon={ action.icon }
												onClick={ action.onClick }
												destructive={
													action.destructive
												}
												aria-label={ `${ action.label } ${ cookie.name }` }
											/>
										</Tooltip>
									) ) }
								</div>
							</Table.Cell>
						</Table.Row>
					);
				} ) }
			</Table.Body>
		</Table>
	);
};

export default CookieListTable;
