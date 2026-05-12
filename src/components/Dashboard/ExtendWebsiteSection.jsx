import { Container, Label } from '@bsf/force-ui';
import {
	AstraLogo,
	SpectraLogo,
	SureMailIcon,
	SureFormsIcon,
} from '../../shared/icons';
import PluginCard from './PluginCard';

const extendWebsiteItems = [
	{
		name: 'Astra Theme',
		description: 'Fast and customizable theme for your website.',
		icon: AstraLogo,
		status: 'install',
	},
	{
		name: 'Spectra',
		description: 'Free WordPress Page Builder Plugin.',
		icon: SpectraLogo,
		status: 'install',
	},
	{
		name: 'SureMail',
		description: 'Connect and send emails via SMTP connections.',
		icon: SureMailIcon,
		status: 'install',
	},
	{
		name: 'SureForms',
		description: 'Best no code WordPress form builder',
		icon: SureFormsIcon,
		status: 'active',
	},
];

const ExtendWebsiteSection = () => {
	return (
		<Container
			className="w-full h-fit bg-background-primary border-0.5 border-solid rounded-xl border-border-subtle p-3 shadow-sm"
			containerType="flex"
			direction="column"
			gap="xs"
		>
			<Container.Item className="md:w-full lg:w-full">
				<Container
					align="center"
					className="p-1"
					gap="xs"
					justify="between"
				>
					<Label className="font-semibold text-text-primary">
						Extend Your Website
					</Label>
				</Container>
			</Container.Item>
			<Container.Item className="md:w-full lg:w-full bg-field-primary-background rounded-lg">
				<Container
					containerType="grid"
					className="p-1 gap-1 grid-cols-1 min-[425px]:grid-cols-2 md:grid-cols-2 xl:grid-cols-2"
				>
					{ extendWebsiteItems.map( ( item ) => (
						<PluginCard key={ item.name } item={ item } />
					) ) }
				</Container>
			</Container.Item>
		</Container>
	);
};

export default ExtendWebsiteSection;
