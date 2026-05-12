import { Button, Text } from '@bsf/force-ui';

const LogsTableEmptyState = ( {
	icon: Icon,
	title,
	description,
	actionLabel,
	onActionClick,
} ) => (
	<div className="text-center px-8 py-12">
		{ Icon && <Icon className="size-6 mx-auto text-icon-primary mb-4" /> }
		<Text
			as="h6"
			weight={ 600 }
			size={ 16 }
			color="primary"
			className="mb-1"
		>
			{ title }
		</Text>
		<Text
			as="p"
			size={ 14 }
			weight={ 400 }
			color="tertiary"
			className="mb-4"
		>
			{ description }
		</Text>
		{ actionLabel && onActionClick && (
			<Button size="sm" variant="primary" onClick={ onActionClick }>
				{ actionLabel }
			</Button>
		) }
	</div>
);

export default LogsTableEmptyState;
