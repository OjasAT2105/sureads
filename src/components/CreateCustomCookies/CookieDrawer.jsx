import { Input, TextArea, Text, Select } from '@bsf/force-ui';
import { __ } from '@wordpress/i18n';
import { useEffect, useRef, useState } from '@wordpress/element';
import { EntityDrawer } from '@/shared/components';

const TIMING = {
	FOCUS_DELAY: 200,
};

/**
 * Cookie drawer component for adding/editing cookies.
 * Uses the shared EntityDrawer with cookie-specific form fields.
 * For scanned cookies, only the category field is editable.
 *
 * @param {Object}   props                 - The component props.
 * @param {boolean}  props.isOpen          - Whether the drawer is open.
 * @param {Function} props.setIsOpen       - Function to set the open state.
 * @param {string}   props.mode            - The drawer mode ('add' or 'edit').
 * @param {Object}   props.formData        - The form data object.
 * @param {Object}   props.errors          - Validation errors object.
 * @param {Array}    props.categories      - Available cookie categories.
 * @param {Function} props.register        - Field registration helper.
 * @param {Function} props.setFocus        - Imperative focus setter.
 * @param {Function} props.onUpdate        - Callback when field changes.
 * @param {Function} props.onSave          - Callback when Save is clicked.
 * @param {Function} props.onCancel        - Callback when Cancel is clicked.
 * @param {boolean}  props.isSaving        - Whether the form is saving.
 * @param {boolean}  props.isScannedCookie - Whether editing a scanned cookie (read-only except category).
 * @return {JSX.Element} The cookie drawer component.
 */
const CookieDrawer = ( {
	isOpen,
	setIsOpen,
	mode,
	formData,
	errors,
	categories,
	register,
	setFocus,
	onUpdate,
	onSave,
	onCancel,
	isSaving = false,
	isScannedCookie = false,
} ) => {
	const [ isCategorySelectOpen, setIsCategorySelectOpen ] = useState( false );
	const fallbackRefs = useRef( {
		name: null,
		category: null,
		duration: null,
		provider: null,
		domain: null,
		description: null,
		purpose: null,
	} );

	const isEditMode = mode === 'edit';

	// Determine drawer title and button text based on cookie type
	let drawerTitle;
	let saveButtonText;

	if ( isScannedCookie ) {
		drawerTitle = __( 'Change Cookie Category', 'surecookie' );
		saveButtonText = __( 'Update Category', 'surecookie' );
	} else if ( isEditMode ) {
		drawerTitle = __( 'Edit Cookie', 'surecookie' );
		saveButtonText = __( 'Update Cookie', 'surecookie' );
	} else {
		drawerTitle = __( 'Add New Cookie', 'surecookie' );
		saveButtonText = __( 'Save Cookie', 'surecookie' );
	}

	useEffect( () => {
		if ( ! isOpen ) {
			return;
		}

		setTimeout( () => {
			// For scanned cookies, focus on category (only editable field)
			const focusField = isScannedCookie ? 'category' : 'name';

			if ( typeof setFocus === 'function' ) {
				setFocus( focusField );
				return;
			}

			fallbackRefs.current[ focusField ]?.focus();
		}, TIMING.FOCUS_DELAY );
	}, [ isOpen, setFocus, isScannedCookie ] );

	const nameFieldProps = register ? register( 'name' ) : {};
	const categoryFieldProps = register ? register( 'category' ) : {};
	const durationFieldProps = register ? register( 'duration' ) : {};
	const providerFieldProps = register ? register( 'provider' ) : {};
	const domainFieldProps = register ? register( 'domain' ) : {};
	const descriptionFieldProps = register ? register( 'description' ) : {};
	const purposeFieldProps = register ? register( 'purpose' ) : {};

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
		<EntityDrawer
			isOpen={ isOpen }
			setIsOpen={ setIsOpen }
			title={ drawerTitle }
			saveLabel={ saveButtonText }
			onSave={ onSave }
			onCancel={ onCancel }
			isSaving={ isSaving }
		>
			{ /* For scanned cookies, show cookie name as read-only info */ }
			{ isScannedCookie && (
				<div className="space-y-1.5">
					<Text as="label" size={ 14 } weight={ 500 } color="primary">
						{ __( 'Cookie Name', 'surecookie' ) }
					</Text>
					<Text
						size={ 14 }
						color="secondary"
						className="px-3 py-2 bg-field-secondary-background rounded-md border border-solid border-field-border"
					>
						{ formData.name }
					</Text>
				</div>
			) }

			{ /* Cookie Name Field - only for custom cookies */ }
			{ ! isScannedCookie && (
				<div className="space-y-1.5">
					<Text
						as="label"
						size={ 14 }
						weight={ 500 }
						color="primary"
						htmlFor="cookie-name"
						className='after:content-["*"] after:ml-0.5 after:text-text-error'
					>
						{ __( 'Cookie Name', 'surecookie' ) }
					</Text>
					<Input
						{ ...nameFieldProps }
						ref={ composeRef( 'name', nameFieldProps?.ref ) }
						size="md"
						id="cookie-name"
						type="text"
						value={
							nameFieldProps?.value !== undefined
								? nameFieldProps.value
								: formData.name
						}
						onChange={ getOnChange( 'name', nameFieldProps ) }
						onBlur={ nameFieldProps?.onBlur }
						placeholder={ __(
							'e.g., my_custom_cookie',
							'surecookie'
						) }
						error={ !! errors.name }
						aria-required="true"
						aria-invalid={ !! errors.name }
						aria-describedby={
							errors.name ? 'cookie-name-error' : undefined
						}
					/>
					{ errors.name && (
						<Text
							id="cookie-name-error"
							role="alert"
							size={ 14 }
							weight={ 400 }
							color="error"
						>
							{ errors.name }
						</Text>
					) }
				</div>
			) }

			{ /* Category Field */ }
			<div className="space-y-1.5">
				<Text
					as="label"
					size={ 14 }
					weight={ 500 }
					color="primary"
					htmlFor="cookie-category"
					className='after:content-["*"] after:ml-0.5 after:text-text-error'
				>
					{ __( 'Category', 'surecookie' ) }
				</Text>
				<Select
					value={
						categoryFieldProps?.value !== undefined
							? categoryFieldProps.value
							: formData.category
					}
					onChange={ ( value ) => {
						const onChange = getOnChange(
							'category',
							categoryFieldProps
						);
						if ( onChange ) {
							onChange( value );
						}
					} }
					size="md"
					open={ isCategorySelectOpen }
					onOpenChange={ setIsCategorySelectOpen }
				>
					<Select.Button
						placeholder={ __( 'Select a category', 'surecookie' ) }
						ref={ composeRef(
							'category',
							categoryFieldProps?.ref
						) }
						id="cookie-category"
						onBlur={ categoryFieldProps?.onBlur }
						aria-required="true"
						aria-invalid={ !! errors.category }
						aria-describedby={
							errors.category
								? 'cookie-category-error'
								: undefined
						}
						render={ ( value ) =>
							categories.find(
								( category ) => category.id === value
							)?.name ?? __( 'Unknown', 'surecookie' )
						}
					/>
					<Select.Options className="z-[99999]">
						{ categories.map( ( category ) => (
							<Select.Option
								key={ category.id }
								value={ category.id }
							>
								{ category.name }
							</Select.Option>
						) ) }
					</Select.Options>
				</Select>
				{ errors.category && (
					<Text
						id="cookie-category-error"
						role="alert"
						size={ 14 }
						weight={ 400 }
						color="error"
					>
						{ errors.category }
					</Text>
				) }
				{ categories.length === 0 && (
					<Text size={ 12 } weight={ 400 } color="error">
						{ __(
							'No categories available. Please create a category first.',
							'surecookie'
						) }
					</Text>
				) }
			</div>

			{ /* Remaining fields only for custom cookies */ }
			{ ! isScannedCookie && (
				<>
					{ /* Duration Field */ }
					<div className="space-y-1.5">
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							htmlFor="cookie-duration"
						>
							{ __( 'Duration (Days)', 'surecookie' ) }
						</Text>
						<Input
							{ ...durationFieldProps }
							ref={ composeRef(
								'duration',
								durationFieldProps?.ref
							) }
							size="md"
							id="cookie-duration"
							type="number"
							value={
								durationFieldProps?.value !== undefined
									? durationFieldProps.value
									: formData.duration
							}
							onChange={ getOnChange(
								'duration',
								durationFieldProps
							) }
							onBlur={ durationFieldProps?.onBlur }
							placeholder={ __( 'e.g., 30', 'surecookie' ) }
						/>
					</div>

					{ /* Provider Field */ }
					<div className="space-y-1.5">
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							htmlFor="cookie-provider"
						>
							{ __( 'Provider', 'surecookie' ) }
						</Text>
						<Input
							{ ...providerFieldProps }
							ref={ composeRef(
								'provider',
								providerFieldProps?.ref
							) }
							size="md"
							id="cookie-provider"
							type="text"
							value={
								providerFieldProps?.value !== undefined
									? providerFieldProps.value
									: formData.provider
							}
							onChange={ getOnChange(
								'provider',
								providerFieldProps
							) }
							onBlur={ providerFieldProps?.onBlur }
							placeholder={ __(
								'e.g., Your Company Name',
								'surecookie'
							) }
						/>
					</div>

					{ /* Domain Field */ }
					<div className="space-y-1.5">
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							htmlFor="cookie-domain"
						>
							{ __( 'Domain', 'surecookie' ) }
						</Text>
						<Input
							{ ...domainFieldProps }
							ref={ composeRef(
								'domain',
								domainFieldProps?.ref
							) }
							size="md"
							id="cookie-domain"
							type="text"
							value={
								domainFieldProps?.value !== undefined
									? domainFieldProps.value
									: formData.domain
							}
							onChange={ getOnChange(
								'domain',
								domainFieldProps
							) }
							onBlur={ domainFieldProps?.onBlur }
							placeholder={ __(
								'e.g., .example.com',
								'surecookie'
							) }
						/>
					</div>

					{ /* Description Field */ }
					<div className="space-y-1.5">
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							htmlFor="cookie-description"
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
							id="cookie-description"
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
							rows={ 3 }
							placeholder={ __(
								'Enter a description for this cookie…',
								'surecookie'
							) }
						/>
					</div>

					{ /* Purpose Field */ }
					<div className="space-y-1.5">
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							htmlFor="cookie-purpose"
						>
							{ __( 'Purpose', 'surecookie' ) }
						</Text>
						<TextArea
							{ ...purposeFieldProps }
							ref={ composeRef(
								'purpose',
								purposeFieldProps?.ref
							) }
							className="block w-full"
							size="md"
							id="cookie-purpose"
							value={
								purposeFieldProps?.value !== undefined
									? purposeFieldProps.value
									: formData.purpose
							}
							onChange={ getOnChange(
								'purpose',
								purposeFieldProps
							) }
							onBlur={ purposeFieldProps?.onBlur }
							rows={ 2 }
							placeholder={ __(
								'Describe the purpose of this cookie…',
								'surecookie'
							) }
						/>
					</div>
				</>
			) }
		</EntityDrawer>
	);
};

export default CookieDrawer;
