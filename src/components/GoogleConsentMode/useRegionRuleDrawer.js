import { useEntityDrawer } from '@/shared/components';
import { regionRuleFormSchema } from './regionRuleValidation';

/**
 * Default form values for a region consent rule.
 */
const defaultValues = {
	region: '',
	functional: false,
	analytics: false,
	marketing: false,
};

/**
 * Drawer hook for region consent default rules.
 * Wraps useEntityDrawer with region-rule-specific schema and defaults.
 *
 * @return {Object} Drawer state and handlers.
 * @since 0.0.0-alpha.2
 */
const useRegionRuleDrawer = () =>
	useEntityDrawer( {
		schema: regionRuleFormSchema,
		defaultValues,
		idKey: 'id',
	} );

export default useRegionRuleDrawer;
