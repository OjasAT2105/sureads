import { useState, useCallback, useRef, useMemo } from '@wordpress/element';
import { z } from 'zod';

/**
 * @typedef {Object} UseFormValidationOptions
 * @property {boolean}                        [focusOnError=false]        - Whether to focus the first error field on validation failure.
 * @property {'onSubmit'|'onBlur'|'onChange'} [validationMode='onSubmit'] - When to trigger validation.
 * @property {'onChange'|'onBlur'|'onSubmit'} [reValidateMode='onChange'] - When to re-validate after submission.
 * @property {Object}                         [defaultValues=undefined]   - Default values for the form fields.
 * @property {string[]}                       [focusOrder=undefined]      - Optional order of fields for focusing on errors.
 */

const defaultOptions = {
	focusOnError: false,
	validationMode: 'onSubmit', // onSubmit | onBlur | onChange
	reValidateMode: 'onChange', // onChange | onBlur | onSubmit
	defaultValues: undefined,
	focusOrder: undefined,
};

/**
 * Custom hook for form validation using Zod schema.
 * Provides a reusable validation layer that works with any form and schema.
 *
 * @example
 * // Basic usage with register (react-hook-form style)
 * const { register, handleSubmit, errors } = useFormValidation(
 *   z.object({ name: z.string().min(1) }),
 *   { name: '' },
 *   { focusOnError: true }
 * );
 *
 * // In component:
 * <input {...register('name')} />
 * <button onClick={handleSubmit(onValid, onInvalid)}>Submit</button>
 *
 * @example
 * // Backward compatible usage (legacy API)
 * const { formData, errors, validateForm, updateField } = useFormValidation(
 *   schema,
 *   initialData
 * );
 *
 * // In component:
 * <input value={formData.name} onChange={(e) => updateField('name', e.target.value)} />
 * <button onClick={() => { if (validateForm()) {  save  } }}>Submit</button>
 *
 * @example
 * // With validation modes and focus
 * const { register, handleSubmit, setFocus, formState } = useFormValidation(
 *   schema,
 *   initialData,
 *   {
 *     validationMode: 'onBlur',
 *     reValidateMode: 'onChange',
 *     focusOnError: true,
 *     focusOrder: ['name', 'email']
 *   }
 * );
 *
 * @param {z.ZodSchema}              schema      - The Zod schema to validate against.
 * @param {Object}                   initialData - The initial form data.
 * @param {UseFormValidationOptions} [options]   - Optional configuration options.
 * @return {Object} The form state and validation handlers.
 */
const useFormValidation = ( schema, initialData = {}, options = {} ) => {
	const resolvedOptions = { ...defaultOptions, ...options };
	const {
		focusOnError,
		validationMode,
		reValidateMode,
		defaultValues,
		focusOrder,
	} = resolvedOptions;

	const initialValues = useMemo(
		() => defaultValues || initialData,
		[ defaultValues, initialData ]
	);

	const [ formData, setFormData ] = useState( initialValues );
	const [ errors, setErrors ] = useState( {} );
	const [ touchedFields, setTouchedFields ] = useState( new Set() );
	const [ dirtyFields, setDirtyFields ] = useState( new Set() );
	const [ isSubmitted, setIsSubmitted ] = useState( false );
	const [ submitCount, setSubmitCount ] = useState( 0 );

	// Track registration order and refs for focus management
	const registeredOrderRef = useRef( [] );
	const registeredRefs = useRef( {} );

	/**
	 * Validate form data against the schema.
	 *
	 * @param {Object} data - The data to validate. Defaults to current formData.
	 * @return {boolean} True if validation passes.
	 */
	const mapZodErrors = useCallback( ( error ) => {
		if ( error && typeof error === 'object' && 'issues' in error ) {
			const newErrors = {};
			const issues = error.issues || error.errors || [];
			issues.forEach( ( issue ) => {
				const fieldPath = issue.path ? issue.path.join( '.' ) : 'root';
				newErrors[ fieldPath ] = issue.message;
			} );
			return newErrors;
		}

		if ( error instanceof z.ZodError ) {
			const newErrors = {};
			error.issues.forEach( ( issue ) => {
				const fieldPath = issue.path ? issue.path.join( '.' ) : 'root';
				newErrors[ fieldPath ] = issue.message;
			} );
			return newErrors;
		}

		return {};
	}, [] );

	const setFocus = useCallback( ( fieldName ) => {
		const node = registeredRefs.current[ fieldName ];
		if ( node && typeof node.focus === 'function' ) {
			node.focus();
		}
	}, [] );

	const focusFirstError = useCallback(
		( errorMap ) => {
			const order =
				focusOrder &&
				Array.isArray( focusOrder ) &&
				focusOrder.length > 0
					? focusOrder
					: registeredOrderRef.current;

			const fallbackField = Object.keys( errorMap )[ 0 ];
			const targetField =
				order.find( ( field ) => errorMap[ field ] ) || fallbackField;

			if ( targetField ) {
				setFocus( targetField );
			}
		},
		[ focusOrder, setFocus ]
	);

	const validateForm = useCallback(
		( data = formData, { shouldFocus = focusOnError } = {} ) => {
			const result = schema.safeParse( data );

			if ( result.success ) {
				setErrors( {} );
				return true;
			}

			const newErrors = mapZodErrors( result.error );
			setErrors( newErrors );

			if ( shouldFocus && focusOnError ) {
				focusFirstError( newErrors );
			}

			return false;
		},
		[ formData, focusFirstError, focusOnError, mapZodErrors, schema ]
	);

	/**
	 * Update a single form field.
	 *
	 * @param {string} field - The field name to update.
	 * @param {*}      value - The new value.
	 * @return {void}
	 */
	const updateField = useCallback(
		( field, value, { shouldValidate = false } = {} ) => {
			setFormData( ( prev ) => ( {
				...prev,
				[ field ]: value,
			} ) );

			setDirtyFields( ( prev ) => {
				const next = new Set( prev );
				next.add( field );
				return next;
			} );

			// Clear error for this field when user starts typing
			if ( errors[ field ] ) {
				setErrors( ( prev ) => {
					const newErrors = { ...prev };
					delete newErrors[ field ];
					return newErrors;
				} );
			}

			if ( shouldValidate ) {
				const nextData = {
					...formData,
					[ field ]: value,
				};
				validateForm( nextData, { shouldFocus: false } );
			}
		},
		[ errors, formData, validateForm ]
	);

	/**
	 * Update multiple form fields at once.
	 *
	 * @param {Object} updates - Object with field names as keys and new values.
	 * @return {void}
	 */
	const updateFields = useCallback(
		( updates, { shouldValidate = false } = {} ) => {
			setFormData( ( prev ) => ( {
				...prev,
				...updates,
			} ) );

			setDirtyFields( ( prev ) => {
				const next = new Set( prev );
				Object.keys( updates ).forEach( ( field ) =>
					next.add( field )
				);
				return next;
			} );

			// Clear errors for updated fields
			if ( Object.keys( errors ).length > 0 ) {
				const newErrors = { ...errors };
				Object.keys( updates ).forEach( ( field ) => {
					delete newErrors[ field ];
				} );
				setErrors( newErrors );
			}

			if ( shouldValidate ) {
				const nextData = {
					...formData,
					...updates,
				};
				validateForm( nextData, { shouldFocus: false } );
			}
		},
		[ errors, formData, validateForm ]
	);

	/**
	 * Reset form to initial data and clear errors.
	 *
	 * @return {void}
	 */
	const resetForm = useCallback(
		( newData = initialValues ) => {
			setFormData( newData );
			setErrors( {} );
			setTouchedFields( new Set() );
			setDirtyFields( new Set() );
		},
		[ initialValues ]
	);

	/**
	 * Reset form with new data and clear errors.
	 *
	 * @param {Object} newData - The new data to set.
	 * @return {void}
	 */
	const setFormDataWithReset = useCallback(
		( newData ) => {
			resetForm( newData );
		},
		[ resetForm ]
	);

	const setError = useCallback( ( name, message ) => {
		setErrors( ( prev ) => ( {
			...prev,
			[ name ]: message,
		} ) );
	}, [] );

	const clearErrors = useCallback( ( names ) => {
		if ( ! names ) {
			setErrors( {} );
			return;
		}

		const list = Array.isArray( names ) ? names : [ names ];
		setErrors( ( prev ) => {
			const next = { ...prev };
			list.forEach( ( field ) => delete next[ field ] );
			return next;
		} );
	}, [] );

	const getValues = useCallback( () => formData, [ formData ] );

	const setValue = useCallback(
		(
			name,
			value,
			{ shouldValidate = false, shouldDirty = true } = {}
		) => {
			updateField( name, value, { shouldValidate } );

			if ( shouldDirty ) {
				setDirtyFields( ( prev ) => {
					const next = new Set( prev );
					next.add( name );
					return next;
				} );
			}
		},
		[ updateField ]
	);

	const register = useCallback(
		( name, fieldOptions = {} ) => {
			if ( ! registeredOrderRef.current.includes( name ) ) {
				registeredOrderRef.current.push( name );
			}

			const setValueAs = fieldOptions.setValueAs;
			const shouldValidateOnChange =
				validationMode === 'onChange' ||
				( isSubmitted && reValidateMode === 'onChange' );
			const shouldValidateOnBlur =
				validationMode === 'onBlur' ||
				( isSubmitted && reValidateMode === 'onBlur' );

			return {
				name,
				value: formData?.[ name ] ?? '',
				onChange: ( value ) => {
					const nextValue =
						typeof setValueAs === 'function'
							? setValueAs( value )
							: value;

					updateField( name, nextValue, {
						shouldValidate: shouldValidateOnChange,
					} );
				},
				onBlur: () => {
					setTouchedFields( ( prev ) => {
						const next = new Set( prev );
						next.add( name );
						return next;
					} );

					if ( shouldValidateOnBlur ) {
						validateForm( undefined, { shouldFocus: false } );
					}
				},
				ref: ( node ) => {
					registeredRefs.current[ name ] = node;
				},
			};
		},
		[
			formData,
			isSubmitted,
			reValidateMode,
			updateField,
			validateForm,
			validationMode,
		]
	);

	const handleSubmit = useCallback(
		( onValid, onInvalid ) => ( event ) => {
			if ( event && typeof event.preventDefault === 'function' ) {
				event.preventDefault();
			}

			setSubmitCount( ( prev ) => prev + 1 );
			setIsSubmitted( true );

			const isValid = validateForm( undefined, {
				shouldFocus: focusOnError,
			} );

			if ( isValid ) {
				onValid?.( formData );
				return formData;
			}

			onInvalid?.( errors );
			return undefined;
		},
		[ errors, focusOnError, formData, validateForm ]
	);

	const formState = useMemo(
		() => ( {
			isDirty: dirtyFields.size > 0,
			dirtyFields,
			touchedFields,
			submitCount,
			isSubmitted,
			isValid: Object.keys( errors ).length === 0,
		} ),
		[ dirtyFields, errors, isSubmitted, submitCount, touchedFields ]
	);

	return {
		formData,
		setFormData,
		errors,
		setErrors,
		validateForm,
		updateField,
		updateFields,
		resetForm,
		setFormDataWithReset,
		setError,
		clearErrors,
		setValue,
		getValues,
		setFocus,
		handleSubmit,
		register,
		formState,
	};
};

export default useFormValidation;
