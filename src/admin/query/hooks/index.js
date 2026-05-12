/**
 * TanStack Query hooks exports
 *
 * All custom query hooks are exported from this file for easy importing.
 */

export { useSettingsQuery, useSaveSettingsMutation } from './useSettingsQuery';
export {
	useConsentLogs,
	processChartData,
	useDeleteConsentLog,
	useUniqueCountries,
} from './useConsentLogs';
export { useScannedCookies } from './useScannedCookies';
export {
	useConflictingPlugins,
	useDeactivatePlugin,
} from './useConflictingPlugins';
export {
	useInstallActivatePlugin,
	useActivatePlugin,
	useGetPromotionalPlugins,
} from './usePluginManagement';
export {
	useCookieCategories,
	useCreateCategory,
	useUpdateCategory,
	useDeleteCategory,
} from './useCookieCategoriesQuery';
export {
	useGetCustomCookies,
	useCreateCustomCookie,
	useUpdateCustomCookie,
	useDeleteCustomCookie,
	useUpdateScannedCookieCategory,
} from './useCustomCookiesQuery';
export { usePagesScanningMutation } from './usePagesScanner';
export { useScanStatus } from './useScanStatus';
export { useCancelScan } from './useCancelScan';
export { useScanQuota, AUTH_ERROR_CODES } from './useScanQuota';
export { useCookiePolicyPage } from './useCookiePolicyPage';
