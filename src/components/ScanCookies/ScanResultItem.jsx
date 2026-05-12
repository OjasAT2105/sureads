import { __ } from '@wordpress/i18n';
import { Text } from '@bsf/force-ui';

const ScanResultItem = ( { category, onClick } ) => {
	return (
		<div
			className="bg-white border border-border-subtle rounded-lg p-4 cursor-pointer hover:border-border-active transition-colors"
			onClick={ () => onClick( category ) }
		>
			<div className="flex items-center justify-between">
				<div className="flex-1">
					<Text as="p" color="primary" size={ 14 } weight={ 500 }>
						{ category.name }
					</Text>
					<Text as="p" color="tertiary" size={ 12 } weight={ 400 }>
						{ `${ category.count } ${ __(
							'cookies found',
							'surecookie'
						) }` }
					</Text>
				</div>
			</div>
		</div>
	);
};

export default ScanResultItem;
