import { forwardRef, useState, useEffect } from '@wordpress/element';
import { Select } from '@bsf/force-ui'; // assuming Select is exported from here
import { __ } from '@wordpress/i18n';

const SelectWithCustomSearch = forwardRef(
	(
		{
			id,
			searchFn,
			size = 'md',
			combobox,
			multiple = false,
			label,
			placeholder,
			value,
			onChange,
			options = [],
			by = 'value',
		},
		ref
	) => {
		const [ selectOptions, setSelectOptions ] = useState( options );

		// Ensure the currently selected value is always present in the options
		// list so the combobox can display it (e.g. after a page refresh).
		useEffect( () => {
			if ( ! value ) {
				return;
			}
			setSelectOptions( ( prev ) => {
				const valueExists = prev.some(
					( opt ) => opt.value === value.value
				);
				if ( valueExists ) {
					return prev;
				}
				return [ value, ...prev ];
			} );
		}, [ value ] );

		const handleSearch = searchFn
			? async ( keyword ) => {
				const results = await searchFn( keyword );
				setSelectOptions( results );
			  }
			: undefined;

		return (
			<Select
				id={ id }
				size={ size }
				by={ by }
				combobox={ combobox }
				multiple={ multiple }
				value={ value }
				onChange={ onChange }
				{ ...( combobox &&
					typeof searchFn === 'function' && {
					searchFn: handleSearch,
				} ) }
			>
				<Select.Button
					label={ label }
					render={ ( selectedValue ) => selectedValue?.label }
					placeholder={ placeholder }
					type="button"
					ref={ ref }
				/>
				<Select.Options>
					{ selectOptions.length > 0 ? (
						selectOptions.map( ( option ) => (
							<Select.Option
								key={ option.value }
								value={ option }
							>
								{ option.label }
							</Select.Option>
						) )
					) : (
						<Select.Option value="" disabled>
							{ __( 'No options available', 'surecookie' ) }
						</Select.Option>
					) }
				</Select.Options>
			</Select>
		);
	}
);

export default SelectWithCustomSearch;
