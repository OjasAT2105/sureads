import { Input, TextArea, Text } from '@bsf/force-ui';
import { __ } from '@wordpress/i18n';
import { useRef } from '@wordpress/element';

/**
 * Category form fields component.
 * Renders the Name and Description fields for adding or editing a category.
 * Can be used standalone or embedded within a multi-screen drawer.
 *
 * @param {Object}   props          - Component props.
 * @param {Object}   props.formData - The form data object { name, description }.
 * @param {Object}   props.errors   - Validation errors object.
 * @param {Function} props.register - Field registration helper from validation hook.
 * @param {Function} props.onUpdate - Callback when form field changes (fallback when register is not used).
 * @return {JSX.Element} The category form fields component.
 */
const CategoryFormFields = ( { formData, errors, register, onUpdate } ) => {
	const fallbackRefs = useRef( {
		name: null,
		description: null,
	} );

	const nameFieldProps = register ? register( 'name' ) : {};
	const descriptionFieldProps = register ? register( 'description' ) : {};

	const composeRef = ( fieldKey, registerRef ) => ( node ) => {
		if ( typeof registerRef === 'function' ) {
			registerRef( node );
		}

		fallbackRefs.current[ fieldKey ] = node;
	};

	const getOnChange = ( fieldKey, fieldProps ) => {
		if ( fieldProps?.onChange ) {
			return fieldProps.onChange;
		}

		if ( typeof onUpdate === 'function' ) {
			return ( value ) => onUpdate( fieldKey, value );
		}

		return undefined;
	};

	return (
		<>
			{ /* Category Name Field */ }
			<div className="space-y-1.5">
				<Text
					as="label"
					size={ 14 }
					weight={ 500 }
					color="primary"
					htmlFor="category-name"
					className='after:content-["*"] after:ml-0.5 after:text-text-error'
				>
					{ __( 'Category Name', 'surecookie' ) }
				</Text>
				<Input
					{ ...nameFieldProps }
					ref={ composeRef( 'name', nameFieldProps?.ref ) }
					size="md"
					id="category-name"
					type="text"
					value={
						nameFieldProps?.value !== undefined
							? nameFieldProps.value
							: formData.name
					}
					onChange={ getOnChange( 'name', nameFieldProps ) }
					onBlur={ nameFieldProps?.onBlur }
					placeholder={ __(
						'e.g., Performance Cookies',
						'surecookie'
					) }
					error={ !! errors.name }
					aria-required="true"
					aria-invalid={ !! errors.name }
					aria-describedby={
						errors.name ? 'category-name-error' : undefined
					}
				/>
				{ errors.name && (
					<Text
						id="category-name-error"
						role="alert"
						size={ 14 }
						weight={ 400 }
						color="error"
					>
						{ errors.name }
					</Text>
				) }
			</div>

			{ /* Category Description Field */ }
			<div className="space-y-1.5">
				<Text
					as="label"
					size={ 14 }
					weight={ 500 }
					color="primary"
					htmlFor="category-description"
				>
					{ __( 'Description', 'surecookie' ) }
				</Text>
				<TextArea
					{ ...descriptionFieldProps }
					ref={ composeRef(
						'description',
						descriptionFieldProps?.ref
					) }
					className="block w-full"
					size="md"
					id="category-description"
					value={
						descriptionFieldProps?.value !== undefined
							? descriptionFieldProps.value
							: formData.description
					}
					onChange={ getOnChange(
						'description',
						descriptionFieldProps
					) }
					onBlur={ descriptionFieldProps?.onBlur }
					rows={ 4 }
					placeholder={ __(
						'Enter a description for this cookie category…',
						'surecookie'
					) }
				/>
			</div>
		</>
	);
};

export default CategoryFormFields;
