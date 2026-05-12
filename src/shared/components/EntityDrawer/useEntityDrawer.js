import { useState, useCallback } from '@wordpress/element';
import useFormValidation from '@/shared/hooks/useFormValidation';

/**
 * Generic drawer hook factory for CRUD entity operations.
 * Provides a unified drawer state manager that works with any entity type.
 *
 * @example
 * // Category drawer usage
 * const categoryDrawer = useEntityDrawer({
 *   schema: categoryFormSchema,
 *   defaultValues: { name: '', description: '' },
 *   idKey: 'id',
 * });
 *
 * @example
 * // Cookie drawer usage
 * const cookieDrawer = useEntityDrawer({
 *   schema: cookieFormSchema,
 *   defaultValues: { name: '', category: '', duration: '' },
 *   idKey: 'id',
 * });
 *
 * @param {Object} options               - Configuration options.
 * @param {Object} options.schema        - Zod validation schema for the entity form.
 * @param {Object} options.defaultValues - Default form values when adding new entity.
 * @param {string} [options.idKey='id']  - Key name for entity ID in the entity object.
 * @param {Object} [options.formOptions] - Additional options for useFormValidation hook.
 * @return {Object} Drawer state and handlers.
 */
const useEntityDrawer = ( {
	schema,
	defaultValues,
	idKey = 'id',
	formOptions = {},
} ) => {
	const [ isOpen, setIsOpen ] = useState( false );
	const [ mode, setMode ] = useState( 'add' ); // 'add' or 'edit'
	const [ entityId, setEntityId ] = useState( null );

	// Use the reusable form validation hook with provided schema
	const {
		formData,
		errors,
		validateForm,
		updateField,
		setFormDataWithReset,
		register,
		handleSubmit,
		setFocus,
	} = useFormValidation( schema, defaultValues, {
		focusOnError: true,
		validationMode: 'onSubmit',
		reValidateMode: 'onChange',
		...formOptions,
	} );

	/**
	 * Open drawer for adding a new entity.
	 *
	 * @param {Object} [initialValues] - Optional initial values to override defaults.
	 * @return {void}
	 */
	const openForAdd = useCallback(
		( initialValues = {} ) => {
			setMode( 'add' );
			setEntityId( null );
			setFormDataWithReset( { ...defaultValues, ...initialValues } );
			setIsOpen( true );
		},
		[ defaultValues, setFormDataWithReset ]
	);

	/**
	 * Open drawer for editing an existing entity.
	 *
	 * @param {Object} entity - The entity object to edit.
	 * @return {void}
	 */
	const openForEdit = useCallback(
		( entity ) => {
			setMode( 'edit' );
			setEntityId( entity[ idKey ] );

			// Map entity fields to form data using defaultValues keys
			const formValues = Object.keys( defaultValues ).reduce(
				( acc, key ) => {
					acc[ key ] = entity[ key ] ?? defaultValues[ key ];
					return acc;
				},
				{}
			);

			setFormDataWithReset( formValues );
			setIsOpen( true );
		},
		[ defaultValues, idKey, setFormDataWithReset ]
	);

	/**
	 * Close the drawer and reset state.
	 *
	 * @return {void}
	 */
	const close = useCallback( () => {
		setIsOpen( false );
		setFormDataWithReset( defaultValues );
		setEntityId( null );
	}, [ defaultValues, setFormDataWithReset ] );

	/**
	 * Update form data with value changes.
	 *
	 * @param {string} field - The field name to update.
	 * @param {*}      value - The new value.
	 * @return {void}
	 */
	const updateFormData = useCallback(
		( field, value ) => {
			updateField( field, value );
		},
		[ updateField ]
	);

	return {
		// State
		isOpen,
		setIsOpen,
		mode,
		entityId,
		formData,
		errors,

		// Form helpers
		register,
		handleSubmit,
		setFocus,
		validateForm,
		updateFormData,

		// Actions
		openForAdd,
		openForEdit,
		close,
	};
};

export default useEntityDrawer;
