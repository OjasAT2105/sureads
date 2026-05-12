import { useEntityDrawer } from '@/shared/components';
import { cookieFormSchema } from './cookieValidation';

/**
 * Custom hook to manage cookie drawer state (add/edit mode).
 * Uses the shared useEntityDrawer factory with cookie-specific configuration.
 *
 * @return {Object} The drawer state and handlers.
 */
const useCookieDrawer = () =>
	useEntityDrawer( {
		schema: cookieFormSchema,
		defaultValues: {
			name: '',
			category: '',
			duration: '',
			provider: '',
			domain: '',
			description: '',
			purpose: '',
		},
		idKey: 'id',
	} );

export default useCookieDrawer;
