import { Container, Label, Text } from '@bsf/force-ui';
import { __ } from '@wordpress/i18n';
import { Ticket, MessageSquare, Star, Info } from 'lucide-react';
import { SureCookieLogo } from '@/shared/icons';
import { getSureCookieLink } from '@/shared';

const getQuickLinks = ( isProActive ) => [
	{
		label: __( 'Open Support Ticket', 'surecookie' ),
		icon: <Ticket className="size-4" />,
		link: isProActive
			? 'https://my.surecookie.com/support/'
			: 'https://wordpress.org/support/plugin/surecookie/',
		external: true,
	},
	{
		label: __( 'Help Center', 'surecookie' ),
		icon: <Info className="size-4" />,
		link: getSureCookieLink( 'quick_access_help_center', 'docs/' ),
		external: true,
	},
	{
		label: __( 'Join our Community', 'surecookie' ),
		icon: <MessageSquare className="size-4" />,
		link: 'http://facebook.com/groups/surecrafted/',
		external: true,
	},
	{
		label: __( 'Leave Us a Review', 'surecookie' ),
		icon: <Star className="size-4" />,
		link: 'https://wordpress.org/support/plugin/surecookie/reviews/#new-post',
		external: true,
	},
];

const onboardingSetup = [
	{
		label: __( 'Launch Setup Wizard', 'surecookie' ),
		icon: <SureCookieLogo className="size-4" />,
		link:
			( window?.surecookieAdminData?.wp_dashboard_url ?? '' ) +
			'?page=surecookie-onboarding',
		external: false,
	},
];

const QuickAccessSection = () => {
	const isProActive = Boolean( window?.surecookieAdminData?.is_pro_active );
	const quickLinks = getQuickLinks( isProActive );
	const quickAccessLinks =
		'yes' !== window?.surecookieAdminData?.onboarding_complete_status &&
		window?.surecookieAdminData?.can_manage_settings
			? [ ...onboardingSetup, ...quickLinks ]
			: [ ...quickLinks ];

	return (
		<Container
			className="w-full h-fit bg-background-primary border-0.5 border-solid rounded-xl border-border-subtle p-3 shadow-sm"
			containerType="flex"
			direction="column"
			gap="xs"
		>
			<Container.Item className="md:w-full lg:w-full p-1">
				<Label className="font-semibold text-text-primary">
					{ __( 'Quick Access', 'surecookie' ) }
				</Label>
			</Container.Item>
			<Container.Item className="flex flex-col md:w-full lg:w-full bg-field-primary-background gap-1 p-1 rounded-lg">
				{ quickAccessLinks.map( ( link ) => (
					<div
						key={ link.label }
						className="group/quick-access-item p-2 gap-1 items-center bg-background-primary rounded-md shadow-sm cursor-pointer hover:bg-background-secondary transition-colors duration-150"
						onClick={ () => {
							if ( link.external ) {
								window.open(
									link.link,
									'_blank',
									'noopener,noreferrer'
								);
							} else {
								window.location.href = link.link;
							}
						} }
					>
						<Container
							align="center"
							className="gap-2 p-1"
							containerType="flex"
							direction="row"
						>
							<Container.Item className="flex text-icon-primary group-hover/quick-access-item:text-link-primary-hover">
								{ link.icon }
							</Container.Item>
							<Container.Item className="flex">
								<Text
									as="p"
									size={ 14 }
									weight={ 500 }
									color="primary"
									className="group-hover/quick-access-item:text-link-primary-hover"
								>
									{ link.label }
								</Text>
							</Container.Item>
						</Container>
					</div>
				) ) }
			</Container.Item>
		</Container>
	);
};

export default QuickAccessSection;
