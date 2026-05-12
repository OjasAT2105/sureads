import { z } from 'zod';
import { __ } from '@wordpress/i18n';

/**
 * Zod schema for cookie form validation.
 * Reusable schema that can be imported and used with useFormValidation hook.
 */
export const cookieFormSchema = z.object( {
	name: z
		.string()
		.min( 1, {
			message: __( 'Please enter a cookie name', 'surecookie' ),
		} )
		.trim(),
	category: z.string().min( 1, {
		message: __( 'Please select a category', 'surecookie' ),
	} ),
	duration: z.string().optional().default( '' ),
	provider: z.string().optional().default( '' ),
	domain: z.string().optional().default( '' ),
	description: z.string().optional().default( '' ),
	purpose: z.string().optional().default( '' ),
} );

/**
 * TypeScript-like type for cookie form data.
 * Can be used for type hints in JSDoc comments.
 *
 * @typedef {z.infer<typeof cookieFormSchema>} CookieFormData
 */
