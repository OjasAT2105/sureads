import { useMemo } from '@wordpress/element';

/**
 * Composes CRUD operations with unified loading/saving states.
 * Provides a clean API for tracking mutation states across create, update, and delete operations.
 *
 * @example
 * const { isSaving, isDeleting } = useCRUDOperations({
 *   createMutation,
 *   updateMutation,
 *   deleteMutation,
 * });
 *
 * // Use in UI:
 * <Button disabled={isSaving}>Save</Button>
 * <Button disabled={isDeleting}>Delete</Button>
 *
 * @param {Object} mutations                  - Object containing mutation hooks.
 * @param {Object} mutations.createMutation   - Create mutation from react-query.
 * @param {Object} mutations.updateMutation   - Update mutation from react-query.
 * @param {Object} [mutations.deleteMutation] - Delete mutation from react-query.
 * @return {Object} Unified CRUD state indicators.
 */
const useCRUDOperations = ( {
	createMutation,
	updateMutation,
	deleteMutation,
} ) => {
	const isSaving = useMemo( () => {
		return (
			( createMutation?.isPending ?? false ) ||
			( updateMutation?.isPending ?? false )
		);
	}, [ createMutation?.isPending, updateMutation?.isPending ] );

	const isDeleting = useMemo( () => {
		return deleteMutation?.isPending ?? false;
	}, [ deleteMutation?.isPending ] );

	const isLoading = useMemo( () => {
		return isSaving || isDeleting;
	}, [ isSaving, isDeleting ] );

	const createError = createMutation?.error ?? null;
	const updateError = updateMutation?.error ?? null;
	const deleteError = deleteMutation?.error ?? null;

	const hasError = useMemo( () => {
		return !! ( createError || updateError || deleteError );
	}, [ createError, updateError, deleteError ] );

	return {
		// Combined states
		isSaving,
		isDeleting,
		isLoading,
		hasError,

		// Individual errors
		createError,
		updateError,
		deleteError,

		// Mutation references (for direct access if needed)
		mutations: {
			create: createMutation,
			update: updateMutation,
			delete: deleteMutation,
		},
	};
};

export default useCRUDOperations;
