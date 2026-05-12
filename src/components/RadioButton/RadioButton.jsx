import { cn } from '@/shared/utils/helpers';
import { Text } from '@bsf/force-ui';

/**
 * RadioButton component with custom styling.
 *
 * @param {Object}         props                  - The component props.
 * @param {string}         props.name             - The name attribute for the radio input.
 * @param {string|number}  props.value            - The value attribute for the radio input.
 * @param {boolean}        props.checked          - Whether the radio button is checked.
 * @param {Function}       props.onChange         - Callback function called when the radio button changes.
 * @param {boolean}        [props.disabled=false] - Whether the radio button is disabled.
 * @param {string}         [props.label]          - The label text to display next to the radio button.
 * @param {string}         [props.className='']   - Additional CSS classes to apply to the component.
 * @param {'sm'|'md'|'lg'} [props.size='md']      - The size of the radio button.
 * @return {JSX.Element} The RadioButton component.
 */
const RadioButton = ( {
	name,
	value,
	checked,
	onChange,
	disabled = false,
	label,
	className = '',
	size = 'md',
	...props
} ) => {
	const sizeClasses = {
		sm: 'size-4',
		md: 'size-5',
		lg: 'size-6',
	};

	const dotSizeClasses = {
		sm: 'size-1.5',
		md: 'size-2',
		lg: 'size-2.5',
	};

	const handleChange = ( event ) => {
		if ( onChange ) {
			onChange( event.target.value, event );
		}
	};

	return (
		<label
			className={ cn(
				'inline-flex items-center cursor-pointer',
				disabled && 'cursor-not-allowed opacity-50',
				className
			) }
		>
			<span className="relative p-0.5">
				<input
					type="radio"
					className={ cn(
						'peer flex relative cursor-pointer appearance-none transition-all m-0 before:content-[""] checked:before:content-[""] checked:before:hidden before:hidden !border-1.5 border-solid rounded-full border-border-strong hover:border-border-interactive checked:border-border-interactive bg-white checked:bg-toggle-on checked:hover:bg-toggle-on-hover checked:hover:border-toggle-on-hover focus:ring-2 focus:ring-offset-2 focus:ring-focus',
						sizeClasses[ size ],
						disabled && 'cursor-not-allowed'
					) }
					name={ name }
					value={ value }
					checked={ checked }
					onChange={ handleChange }
					disabled={ disabled }
					{ ...props }
				/>
				<span
					className={ cn(
						'inline-flex items-center absolute top-2/4 not-rtl:left-2/4 rtl:right-2/4 -translate-y-2/4 -translate-x-2/4 opacity-0 transition-opacity peer-checked:opacity-100 bg-background-primary rounded-full',
						dotSizeClasses[ size ]
					) }
				>
					<div className="rounded-full bg-current"></div>
				</span>
			</span>
			{ label && (
				<Text as="span" size={ 14 } color="primary" className="ml-2">
					{ label }
				</Text>
			) }
		</label>
	);
};

export default RadioButton;
