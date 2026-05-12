/**
 * Pagination hook for managing pagination state and logic.
 */

import { useState, useCallback } from '@wordpress/element';

/**
 * Generates a range of page numbers and ellipses for pagination.
 *
 * @param {number} currentPage  - The current active page.
 * @param {number} totalPages   - The total number of pages.
 * @param {number} siblingCount - Number of pages to show on each side of the current page.
 * @return {Array} An array containing page numbers and 'ellipsis' strings.
 */
export const getPaginationRange = (
	currentPage,
	totalPages,
	siblingCount = 1
) => {
	// Calculate common values
	const siblingFactor = siblingCount * 2; // Sibling count multiplied by 2
	const totalPageNumbers = siblingFactor + 5; // Total numbers including ellipses and edges

	if ( totalPageNumbers >= totalPages ) {
		// If all pages can fit within the range
		return Array.from( { length: totalPages }, ( _, i ) => i + 1 );
	}

	// Calculate indices
	const leftSiblingIndex = Math.max( currentPage - siblingCount, 1 ); // Left sibling index
	const rightSiblingIndex = Math.min(
		currentPage + siblingCount,
		totalPages
	);

	const showLeftEllipsis = leftSiblingIndex > 2;
	const showRightEllipsis = rightSiblingIndex < totalPages - 1;

	// Constants for the first and last pages
	const firstPage = 1;
	const lastPage = totalPages;

	const pages = [];

	if ( ! showLeftEllipsis && showRightEllipsis ) {
		// Calculate range for the left side
		const leftItemCount = 3 + siblingFactor; // Number of items on the left
		const leftRange = Array.from(
			{ length: leftItemCount },
			( _, i ) => i + 1
		);
		pages.push( ...leftRange, 'ellipsis', lastPage );
	} else if ( showLeftEllipsis && ! showRightEllipsis ) {
		// Calculate range for the right side
		const rightItemCount = 3 + siblingFactor; // Number of items on the right
		const rightRange = Array.from(
			{ length: rightItemCount },
			( _, i ) => totalPages - rightItemCount + i + 1
		);
		pages.push( firstPage, 'ellipsis', ...rightRange );
	} else if ( showLeftEllipsis && showRightEllipsis ) {
		// Calculate middle range
		const middleRange = Array.from(
			{ length: siblingFactor + 1 },
			( _, i ) => currentPage - siblingCount + i
		);
		pages.push(
			firstPage,
			'ellipsis',
			...middleRange,
			'ellipsis',
			lastPage
		);
	}

	return pages;
};

/**
 * Hook for managing pagination state and logic.
 *
 * @param {Object} options              - Pagination options.
 * @param {number} options.initialPage  - Initial page number (default: 1).
 * @param {number} options.perPage      - Items per page (default: 50).
 * @param {number} options.totalItems   - Total number of items.
 * @param {number} options.siblingCount - Number of sibling pages to show (default: 1).
 * @return {Object} Pagination state and handlers.
 */
export const usePagination = ( {
	initialPage = 1,
	perPage = 50,
	totalItems = 0,
	siblingCount = 1,
} = {} ) => {
	const [ currentPage, setCurrentPage ] = useState( initialPage );

	const totalPages = Math.ceil( totalItems / perPage );

	// Get pagination range using the helper function
	const paginationRange = getPaginationRange(
		currentPage,
		totalPages,
		siblingCount
	);

	// Handlers
	const goToPage = useCallback(
		( page ) => {
			const pageNumber = Math.max( 1, Math.min( page, totalPages ) );
			setCurrentPage( pageNumber );
		},
		[ totalPages ]
	);

	const goToFirstPage = useCallback( () => goToPage( 1 ), [ goToPage ] );
	const goToLastPage = useCallback(
		() => goToPage( totalPages ),
		[ goToPage, totalPages ]
	);
	const goToNextPage = useCallback(
		() => goToPage( currentPage + 1 ),
		[ goToPage, currentPage ]
	);
	const goToPreviousPage = useCallback(
		() => goToPage( currentPage - 1 ),
		[ goToPage, currentPage ]
	);

	const canGoToNextPage = currentPage < totalPages;
	const canGoToPreviousPage = currentPage > 1;

	return {
		// State
		currentPage,
		totalPages,
		perPage,
		totalItems,
		paginationRange,

		// Computed values
		startItem: ( currentPage - 1 ) * perPage + 1,
		endItem: Math.min( currentPage * perPage, totalItems ),

		// Handlers
		goToPage,
		goToFirstPage,
		goToLastPage,
		goToNextPage,
		goToPreviousPage,

		// Booleans
		canGoToNextPage,
		canGoToPreviousPage,
	};
};
