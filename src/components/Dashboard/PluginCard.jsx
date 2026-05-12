import { Container, Label, Button } from '@bsf/force-ui';

const PluginCard = ( { item } ) => (
	<Container.Item className="md:w-full lg:w-full flex">
		<Container
			className="flex-1 gap-1 shadow-sm p-2 rounded-md bg-background-primary"
			containerType="flex"
			direction="column"
		>
			<Container.Item>
				<Container className="items-start gap-1.5 p-1">
					<Container.Item
						className="flex mt-0.5"
						grow={ 0 }
						shrink={ 0 }
					>
						<item.icon className="size-5" />
					</Container.Item>
					<Container.Item className="flex">
						<Label className="text-sm font-medium">
							{ item.name }
						</Label>
					</Container.Item>
				</Container>
			</Container.Item>
			<Container.Item className="gap-0.5 p-1" grow={ 1 }>
				<Label
					variant="help"
					className="text-sm font-normal text-text-tertiary"
				>
					{ item.description }
				</Label>
			</Container.Item>
			<Container.Item className="gap-0.5 px-1 pt-2 pb-1">
				<Button
					className="p-1 focus:[box-shadow:none] hover:no-underline"
					size="sm"
					variant="outline"
					disabled={ item.status === 'active' }
				>
					{ item.status === 'active'
						? 'Activated'
						: 'Install & Activate' }
				</Button>
			</Container.Item>
		</Container>
	</Container.Item>
);

export default PluginCard;
