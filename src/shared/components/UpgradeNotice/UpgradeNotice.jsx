import { __ } from '@wordpress/i18n';
import { Text, Button } from '@bsf/force-ui';
import { ArrowUpRight } from 'lucide-react';
import { cn, getSureCookieLink } from '@/shared';

const UpgradeNotice = ( {
	title = __( 'Unlock this feature', 'surecookie' ),
	description = __(
		'Upgrade to SureCookie Pro to access this feature.',
		'surecookie'
	),
	buttonLabel = __( 'Upgrade to Pro', 'surecookie' ),
	buttonHref,
	utmContent = 'upgrade_notice',
	className = '',
} ) => {
	const href =
		buttonHref ||
		getSureCookieLink( `pricing_${ utmContent }`, 'pricing/' );

	return (
		<div
			className={ cn(
				'flex flex-row items-center gap-2 p-3 rounded-lg border border-solid border-brand-primary-200 bg-brand-background-50',
				className
			) }
			role="banner"
		>
			<div className="flex flex-col gap-1 flex-1">
				<Text
					size={ 14 }
					weight={ 600 }
					color="primary"
					lineHeight={ 20 }
				>
					{ title }
				</Text>
				<Text
					size={ 14 }
					weight={ 400 }
					color="secondary"
					lineHeight={ 20 }
				>
					{ description }
				</Text>
			</div>
			<div className="flex items-center gap-2">
				<Button
					tag="a"
					href={ href }
					target="_blank"
					rel="noopener noreferrer"
					variant="link"
					size="md"
					className="no-underline ring-0"
					icon={ <ArrowUpRight className="w-5 h-5" /> }
					iconPosition="right"
				>
					{ buttonLabel }
				</Button>
			</div>
		</div>
	);
};

export default UpgradeNotice;
