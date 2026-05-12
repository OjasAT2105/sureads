import { useEntityDrawer } from '@/shared/components';
import { categoryFormSchema } from './categoryValidation';

/**
 * Custom hook to manage category drawer state (add/edit mode).
 * Uses the shared useEntityDrawer factory with category-specific configuration.
 *
 * @return {Object} The drawer state and handlers.
 */
const useCategoryDrawer = () =>
	useEntityDrawer( {
		schema: categoryFormSchema,
		defaultValues: { name: '', description: '' },
		idKey: 'id',
	} );

export default useCategoryDrawer;
