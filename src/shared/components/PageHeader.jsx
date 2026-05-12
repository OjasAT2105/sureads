/**
 * Shared PageHeader component for consistent page headers across the plugin
 */

import { Text } from '@bsf/force-ui';
import { cn } from '@/shared/utils';

const PageHeader = ( { title, description, className } ) => {
	return (
		<div className={ cn( 'space-y-0.5', className ) }>
			<Text as="h2" size={ 20 } weight={ 600 } color="primary">
				{ title }
			</Text>
			{ description && (
				<Text as="p" size={ 14 } color="secondary">
					{ description }
				</Text>
			) }
		</div>
	);
};

export default PageHeader;
