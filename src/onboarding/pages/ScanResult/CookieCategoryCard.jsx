import { Text, Checkbox } from '@bsf/force-ui';

const CookieCategoryCard = ( { category, onToggle } ) => {
	const handleChange = () => {
		// Prevent toggling if the category is required
		if ( category.required ) {
			return;
		}
		onToggle( category.id );
	};
	return (
		<div
			className="flex items-center justify-between p-3 border border-border rounded-md bg-white hover:bg-gray-50 transition-colors cursor-pointer"
			onClick={ () => onToggle( category.id ) }
		>
			<div className="flex flex-col gap-0.5 pr-4">
				<div className="flex items-center gap-2">
					<Text size={ 14 } weight={ 500 }>
						{ category.label }
					</Text>
				</div>
				<Text size={ 12 } weight={ 400 } color="help">
					{ category.description }
				</Text>
			</div>
			<div
				className="flex-shrink-0 self-start"
				onClick={ ( event ) => event.stopPropagation() }
			>
				<Checkbox
					size="sm"
					checked={ category.checked }
					onChange={ handleChange }
					className={
						category.required ? 'opacity-50 cursor-not-allowed' : ''
					}
				/>
			</div>
		</div>
	);
};

export default CookieCategoryCard;
