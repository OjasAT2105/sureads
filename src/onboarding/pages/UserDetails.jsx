import { __ } from '@wordpress/i18n';
import { Text, Input, Checkbox, Loader } from '@bsf/force-ui';
import { useOnboardingStore } from '@/onboarding/store';
import { createInterpolateElement } from '@wordpress/element';
import { useOnboardingNavigation } from '@/onboarding/hooks';
import FooterAction from '@/onboarding/components/FooterAction';
import { useFormValidation } from '@/shared/hooks';
import { z } from 'zod';
import {
	markOnboardingCompleteAPI,
	saveUserDetailsAPI,
} from '@/onboarding/services';

/* global surecookieOnboardingData */

const { privacyPolicyURL = '' } = surecookieOnboardingData;
const leadDetails = surecookieOnboardingData?.websiteLeadDetails || {};

const getPrefilledValue = ( value, fallback = '' ) => {
	if ( typeof value === 'string' && value.trim() ) {
		return value;
	}

	return typeof fallback === 'string' ? fallback : '';
};

/**
 * Zod schema for user details form validation.
 * Validates fields only when they have values present.
 */
const userDetailsSchema = z.object( {
	firstName: z
		.string()
		.trim()
		.min( 1, {
			message: __( 'First name is required', 'surecookie' ),
		} ),
	lastName: z.string().trim(),
	email: z
		.string()
		.trim()
		.min( 1, {
			message: __( 'Email address is required', 'surecookie' ),
		} )
		.refine(
			( val ) => {
				if ( ! val ) {
					return true;
				}
				const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
				return emailRegex.test( val );
			},
			{
				message: __(
					'Please enter a valid email address',
					'surecookie'
				),
			}
		),
	lead: z.boolean(),
} );

/**
 * User details page.
 *
 * @return {JSX.Element} User details page.
 */
const UserDetails = () => {
	const { gotoNextStep, gotoPreviousStep } = useOnboardingNavigation();
	const [
		storedState = {
			formData: {
				firstName: '',
				lastName: '',
				email: '',
				lead: true,
			},
			isProcessingNext: false,
		},
		dispatch,
	] = useOnboardingStore();
	const isProcessing =
		storedState.isProcessingNext || storedState.isProcessingSkip;
	const disabledClassNames = isProcessing && 'cursor-not-allowed opacity-70';
	const initialFormData = {
		firstName: getPrefilledValue(
			storedState?.formData?.firstName,
			leadDetails?.firstName
		),
		lastName: getPrefilledValue(
			storedState?.formData?.lastName,
			leadDetails?.lastName
		),
		email: getPrefilledValue(
			storedState?.formData?.email,
			leadDetails?.email
		),
		lead:
			typeof storedState?.formData?.lead === 'boolean'
				? storedState.formData.lead
				: true,
	};

	// Initialize form validation with data from store
	const { handleSubmit, errors, formData, register } = useFormValidation(
		userDetailsSchema,
		initialFormData,
		{
			focusOnError: true,
			validationMode: 'onSubmit',
			reValidateMode: 'onChange',
		}
	);

	// Register fields for focus management and validation
	const firstNameField = register( 'firstName' );
	const lastNameField = register( 'lastName' );
	const emailField = register( 'email' );
	const leadField = register( 'lead' );

	const handleInputChange = ( field, registeredField ) => ( value ) => {
		registeredField.onChange( value );
		// Also update store for persistence
		dispatch( { formData: { ...formData, [ field ]: value } } );
	};

	const handleCheckboxChange = ( registeredField ) => ( checked ) => {
		registeredField.onChange( checked );
		// Also update store for persistence
		dispatch( { formData: { ...formData, lead: checked } } );
	};

	const handleBack = () => {
		if ( isProcessing ) {
			return;
		}
		gotoPreviousStep();
	};

	const handleSkip = async () => {
		if ( isProcessing ) {
			return;
		}

		dispatch( { isProcessingSkip: true } );

		try {
			await markOnboardingCompleteAPI();
		} catch ( error ) {
			// Silently fail
		} finally {
			dispatch( { isProcessingSkip: false } );
			gotoNextStep();
		}
	};

	const handleNext = ( event ) => {
		if ( ! formData.lead ) {
			handleSkip();
			return;
		}

		return handleSubmit( async ( validData ) => {
			if ( isProcessing ) {
				return;
			}
			// Form is valid, save to store and navigate
			dispatch( { formData: validData, isProcessingNext: true } );
			try {
				if (
					validData.firstName ||
					validData.lastName ||
					validData.email
				) {
					await saveUserDetailsAPI( validData );
				}
				await markOnboardingCompleteAPI();
			} catch ( error ) {
				// Silently fail
			} finally {
				dispatch( { isProcessingNext: false } );
				gotoNextStep();
			}
		} )( event );
	};

	return (
		<div className="space-y-6">
			{ /* Header */ }
			<div className="space-y-1">
				<Text as="h3" size={ 20 } weight={ 600 } color="primary">
					{ __( 'Okay, just one last step…', 'surecookie' ) }
				</Text>
				<Text as="p" size={ 14 } weight={ 400 } color="secondary">
					{ __(
						'Help us tailor your SureCookie experience by sharing a bit about yourself:',
						'surecookie'
					) }
				</Text>
			</div>

			{ /* Form */ }
			<div className="space-y-6">
				{ /* Name Fields */ }
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div className="space-y-1.5">
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							htmlFor="first-name"
						>
							{ __( 'First Name', 'surecookie' ) }
						</Text>
						<Input
							size="md"
							id="first-name"
							type="text"
							value={ firstNameField.value }
							onChange={ handleInputChange(
								'firstName',
								firstNameField
							) }
							onBlur={ firstNameField.onBlur }
							ref={ firstNameField.ref }
							placeholder={ __(
								'Enter your first name',
								'surecookie'
							) }
							error={ errors.firstName }
						/>
						{ errors.firstName && (
							<Text size={ 14 } color="error">
								{ errors.firstName }
							</Text>
						) }
					</div>
					<div className="space-y-1.5">
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							htmlFor="last-name"
						>
							{ __( 'Last Name', 'surecookie' ) }
						</Text>
						<Input
							size="md"
							id="last-name"
							type="text"
							value={ lastNameField.value }
							onChange={ handleInputChange(
								'lastName',
								lastNameField
							) }
							onBlur={ lastNameField.onBlur }
							ref={ lastNameField.ref }
							placeholder={ __(
								'Enter your last name',
								'surecookie'
							) }
							error={ errors.lastName }
						/>
						{ errors.lastName && (
							<Text size={ 14 } color="error">
								{ errors.lastName }
							</Text>
						) }
					</div>
				</div>

				{ /* Email Field */ }
				<div className="space-y-1.5">
					<Text
						as="label"
						size={ 14 }
						weight={ 500 }
						color="primary"
						htmlFor="email"
					>
						{ __( 'Email Address', 'surecookie' ) }
					</Text>
					<Input
						size="md"
						id="email"
						type="email"
						value={ emailField.value }
						onChange={ handleInputChange( 'email', emailField ) }
						onBlur={ emailField.onBlur }
						ref={ emailField.ref }
						placeholder={ __(
							'Enter your email address',
							'surecookie'
						) }
						error={ errors.email }
					/>
					{ errors.email && (
						<Text size={ 14 } color="error">
							{ errors.email }
						</Text>
					) }
				</div>

				{ /* Notifications Checkbox */ }
				<div className="onboarding-notify-consent">
					<Checkbox
						size="sm"
						checked={ leadField.value }
						onChange={ handleCheckboxChange( leadField ) }
						label={ {
							heading: (
								<span>
									{ createInterpolateElement(
										__(
											'Stay in the loop and help shape SureCookie! Get feature updates, and help us build a better SureCookie by sharing how you use the plugin. <a>Privacy Policy</a>',
											'surecookie'
										),
										{
											a: (
												<Text
													as="a"
													href={ privacyPolicyURL }
													target="_blank"
													rel="noopener noreferrer"
													onClick={ ( event ) =>
														event.stopPropagation()
													}
													className="underline hover:text-link-primary-hover focus:outline-none focus:[box-shadow:none]"
												>
													{ __(
														'Privacy Policy',
														'surecookie'
													) }
												</Text>
											),
										}
									) }
								</span>
							),
						} }
					/>
				</div>
				{ errors.lead && (
					<Text
						size={ 14 }
						color="error"
						style={ { marginLeft: '1.5rem', marginTop: '0.25rem' } }
					>
						{ errors.lead }
					</Text>
				) }
			</div>

			<FooterAction
				className="mt-10 md:!mt-10"
				nextButtonProps={ {
					label: __( 'Finish', 'surecookie' ),
					onClick: handleNext,
					icon: storedState.isProcessingNext && (
						<Loader variant="secondary" />
					),
					disabled: isProcessing,
					className: disabledClassNames,
				} }
				skipButtonProps={ {
					label: __( 'Skip', 'surecookie' ),
					onClick: handleSkip,
					className: disabledClassNames,
				} }
				prevButtonProps={ {
					label: __( 'Back', 'surecookie' ),
					onClick: handleBack,
					disabled: isProcessing,
					className: disabledClassNames,
				} }
			/>
		</div>
	);
};

export default UserDetails;
