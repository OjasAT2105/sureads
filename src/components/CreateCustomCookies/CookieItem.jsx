import { Button, Text } from '@bsf/force-ui';
import { Edit2, Trash2 } from 'lucide-react';
import { __ } from '@wordpress/i18n';
import { Tooltip } from '@/components';
import { cn } from '@/shared';
import { isCookieExpired } from '@/shared/utils/helpers';

/**
 * CookieItem component - displays individual cookie information with actions.
 *
 * @param {Object}   props            - The component props.
 * @param {Object}   props.cookie     - The cookie object.
 * @param {Array}    props.categories - Available categories for lookup.
 * @param {Function} props.onEdit     - Callback when edit button is clicked.
 * @param {Function} props.onDelete   - Callback when delete button is clicked.
 * @return {JSX.Element} The cookie item component.
 */
const CookieItem = ( { cookie, categories, onEdit, onDelete } ) => {
	const isExpired = isCookieExpired( cookie );

	// Find category name
	const category = categories.find( ( cat ) => cat.id === cookie.category );
	const categoryName = category?.name || __( 'Uncategorized', 'surecookie' );

	const actionButtons = [
		{
			icon: <Edit2 />,
			onClick: () => onEdit( cookie ),
			tooltip: __( 'Edit', 'surecookie' ),
		},
		{
			icon: <Trash2 />,
			onClick: () => onDelete( cookie ),
			isDestructive: true,
			tooltip: __( 'Delete', 'surecookie' ),
		},
	];

	return (
		<div className="bg-background-primary border border-border-subtle rounded-lg px-4 py-3 shadow-sm">
			<div className="flex items-start justify-between gap-4">
				<div className="flex-1 space-y-1.5">
					<div className="flex items-center gap-2">
						<Text
							as="h5"
							size={ 14 }
							weight={ 500 }
							color="primary"
						>
							{ cookie.name }
						</Text>
						<span
							className={ cn(
								'px-2 py-0.5 text-xs leading-5 font-semibold rounded-full',
								isExpired
									? 'bg-red-100 text-red-800'
									: 'bg-green-100 text-green-800'
							) }
						>
							{ isExpired
								? __( 'Expired', 'surecookie' )
								: __( 'Active', 'surecookie' ) }
						</span>
					</div>

					<div className="grid grid-cols-2 gap-x-6 gap-y-1">
						<div className="flex items-baseline gap-2">
							<Text
								as="span"
								size={ 12 }
								weight={ 500 }
								color="secondary"
							>
								{ __( 'Category:', 'surecookie' ) }
							</Text>
							<Text
								as="span"
								size={ 12 }
								weight={ 400 }
								color="help"
							>
								{ categoryName }
							</Text>
						</div>

						{ cookie.provider && (
							<div className="flex items-baseline gap-2">
								<Text
									as="span"
									size={ 12 }
									weight={ 500 }
									color="secondary"
								>
									{ __( 'Provider:', 'surecookie' ) }
								</Text>
								<Text
									as="span"
									size={ 12 }
									weight={ 400 }
									color="help"
								>
									{ cookie.provider }
								</Text>
							</div>
						) }

						{ cookie.domain && (
							<div className="flex items-baseline gap-2">
								<Text
									as="span"
									size={ 12 }
									weight={ 500 }
									color="secondary"
								>
									{ __( 'Domain:', 'surecookie' ) }
								</Text>
								<Text
									as="span"
									size={ 12 }
									weight={ 400 }
									color="help"
								>
									{ cookie.domain }
								</Text>
							</div>
						) }

						{ cookie.duration && (
							<div className="flex items-baseline gap-2">
								<Text
									as="span"
									size={ 12 }
									weight={ 500 }
									color="secondary"
								>
									{ __( 'Duration:', 'surecookie' ) }
								</Text>
								<Text
									as="span"
									size={ 12 }
									weight={ 400 }
									color="help"
								>
									{ cookie.duration }{ ' ' }
									{ __( 'days', 'surecookie' ) }
								</Text>
							</div>
						) }
					</div>

					{ cookie.description && (
						<Text
							as="p"
							size={ 12 }
							weight={ 400 }
							color="help"
							className="pt-1"
						>
							{ cookie.description }
						</Text>
					) }
				</div>

				<div className="inline-flex gap-2 items-center [&_svg]:size-3.5">
					{ actionButtons.map( ( button, index ) => (
						<Tooltip key={ index } content={ button.tooltip }>
							<Button
								className={ cn(
									'p-2',
									! button.isDestructive &&
										'text-icon-secondary'
								) }
								variant="ghost"
								size="xs"
								icon={ button.icon }
								onClick={ button.onClick }
								destructive={ button.isDestructive }
							/>
						</Tooltip>
					) ) }
				</div>
			</div>
		</div>
	);
};

export default CookieItem;
