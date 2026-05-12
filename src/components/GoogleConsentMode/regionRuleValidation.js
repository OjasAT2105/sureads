import { z } from 'zod';
import { __ } from '@wordpress/i18n';

/**
 * Validation schema for a region consent default rule.
 *
 * Critical Fix #9: Move region code validation to schema for consistency.
 *
 * @since 0.0.0-alpha.2
 */
export const regionRuleFormSchema = z.object( {
	region: z
		.string()
		.min( 1, {
			message: __(
				'Please enter at least one region code',
				'surecookie'
			),
		} )
		.trim()
		.refine(
			( value ) => {
				// Validate region codes format (ISO 3166-1 alpha-2 or composite like US-CA)
				const codes = value
					.split( ',' )
					.map( ( code ) => code.trim().toUpperCase() )
					.filter( ( code ) => code.length > 0 );

				if ( codes.length === 0 ) {
					return false;
				}

				// Each code must match pattern: AA or AA-BBB
				return codes.every( ( code ) =>
					/^[A-Z]{2}(-[A-Z0-9]{1,3})?$/.test( code )
				);
			},
			{
				message: __(
					'Invalid region code format. Use ISO 3166 codes like EU, US, US-CA, or GB.',
					'surecookie'
				),
			}
		),
	functional: z.boolean().default( false ),
	analytics: z.boolean().default( false ),
	marketing: z.boolean().default( false ),
} );
