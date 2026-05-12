import { z } from 'zod';
import { __ } from '@wordpress/i18n';

/**
 * Zod schema for category form validation.
 * Reusable schema that can be imported and used with useFormValidation hook.
 */
export const categoryFormSchema = z.object( {
	name: z
		.string()
		.min( 1, {
			message: __( 'Please enter a category name', 'surecookie' ),
		} )
		.trim(),
	description: z.string().default( '' ),
} );

/**
 * TypeScript-like type for category form data.
 * Can be used for type hints in JSDoc comments.
 *
 * @typedef {z.infer<typeof categoryFormSchema>} CategoryFormData
 */
