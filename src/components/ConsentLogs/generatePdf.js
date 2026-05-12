import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { __ } from '@wordpress/i18n';
import {
	getStatusDisplay,
	getCategoryName,
	maskIpForDisplay,
	formatDateTime,
} from '@/shared/utils/helpers';
import SureCookieConsentLog from '@/shared/icons/SureCookieConsentLog.png';

// Shared table styling constants.
const TABLE_HEAD_STYLES = {
	fillColor: [ 31, 41, 55 ],
	textColor: [ 255, 255, 255 ],
	font: 'helvetica',
	fontStyle: 'bold',
	fontSize: 10,
	halign: 'left',
};

const TABLE_BODY_STYLES = {
	font: 'helvetica',
	fontStyle: 'normal',
	fontSize: 9,
	textColor: [ 0, 0, 0 ],
};

const TABLE_ALT_ROW_STYLES = {
	fillColor: [ 249, 250, 251 ],
};

/**
 * Generate PDF for a consent log with exact styling from design
 *
 * @param {Object} log        - The consent log object
 * @param {Array}  categories - List of categories for name resolution
 */
export const generateConsentLogPdf = ( log, categories = [] ) => {
	// eslint-disable-next-line new-cap
	const doc = new jsPDF();

	// Set margins
	const leftMargin = 20;
	const rightMargin = 190;
	const contentWidth = rightMargin - leftMargin;

	// Add title (no background)
	let currentY = 20;

	// Add title text
	doc.setFontSize( 14 );
	doc.setFont( 'helvetica', 'bold' );
	doc.setTextColor( 0, 0, 0 );
	doc.text( 'PROOF OF CONSENT', leftMargin, currentY );
	currentY += 10;

	// Add legal disclaimer as plain text
	doc.setFontSize( 9 );
	doc.setFont( 'helvetica', 'normal' );

	const disclaimerText = doc.splitTextToSize(
		'This document serves as legal proof of consent given by the user in accordance with GDPR and other applicable privacy regulations.',
		contentWidth
	);
	doc.text( disclaimerText, leftMargin, currentY );
	currentY += disclaimerText.length * 4 + 6;

	// Add consent details section
	// Section heading - Figtree style (using Helvetica bold as substitute)
	doc.setFontSize( 12 );
	doc.setFont( 'helvetica', 'bold' );
	doc.text( 'Consent Details', leftMargin, currentY );
	currentY += 2;

	// Create table for consent details
	const consentDetailsBody = [
		[ 'Log ID', log.id || 'N/A' ],
		[
			'Timestamp',
			formatDateTime( log.timestamp, { includeTimezone: true } ) || 'N/A',
		],
		[ 'IP Address', maskIpForDisplay( log.ip_address ) ],
		[ 'Country', log.country || 'N/A' ],
		[
			'Consent Status',
			getStatusDisplay( log.action || log.status || 'unknown' ),
		],
		[ 'Consent Preset', log.geo_preset_id || 'Default' ],
		[ 'Consent Session ID', log.session_id || 'N/A' ],
	];

	autoTable( doc, {
		startY: currentY,
		head: [ [ 'Field', 'Value' ] ],
		body: consentDetailsBody,
		theme: 'grid',
		headStyles: {
			fillColor: [ 31, 41, 55 ], // Dark gray matching the design
			textColor: [ 255, 255, 255 ],
			font: 'helvetica',
			fontStyle: 'bold',
			fontSize: 10,
			halign: 'left',
		},
		bodyStyles: {
			font: 'helvetica',
			fontStyle: 'normal',
			fontSize: 9,
			textColor: [ 0, 0, 0 ],
		},
		alternateRowStyles: {
			fillColor: [ 249, 250, 251 ], // Very light gray
		},
		columnStyles: {
			0: { cellWidth: 60, fontStyle: 'normal' },
			1: { cellWidth: 'auto', fontStyle: 'normal' },
		},
		margin: { left: leftMargin, right: 20 },
	} );

	// Add user agent if available
	currentY = doc.lastAutoTable.finalY + 8;

	// Add preferences details
	const preferences = log.preferences || {};

	if (
		preferences &&
		typeof preferences === 'object' &&
		Object.keys( preferences ).length > 0
	) {
		currentY += 10;

		// Section heading - Figtree style
		doc.setFontSize( 12 );
		doc.setFont( 'helvetica', 'bold' );
		doc.text( 'Cookie Preferences', leftMargin, currentY );
		currentY += 2;

		// Create table for preferences
		const preferencesData = [];
		for ( const [ category, accepted ] of Object.entries( preferences ) ) {
			const categoryName = getCategoryName( category, categories );
			if (
				categoryName &&
				( accepted === true ||
					accepted === false ||
					accepted === 'true' ||
					accepted === 'false' )
			) {
				preferencesData.push( [
					categoryName,
					accepted || accepted === 'true' ? 'Accepted' : 'Declined',
				] );
			}
		}

		// Only create the table if there's data to show
		if ( preferencesData.length > 0 ) {
			autoTable( doc, {
				startY: currentY,
				head: [ [ 'Category', 'Status' ] ],
				body: preferencesData,
				theme: 'grid',
				headStyles: {
					fillColor: [ 31, 41, 55 ],
					textColor: [ 255, 255, 255 ],
					font: 'helvetica',
					fontStyle: 'bold',
					fontSize: 10,
					halign: 'left',
				},
				bodyStyles: {
					font: 'helvetica',
					fontStyle: 'normal',
					fontSize: 9,
					textColor: [ 0, 0, 0 ],
				},
				alternateRowStyles: {
					fillColor: [ 249, 250, 251 ],
				},
				columnStyles: {
					0: { cellWidth: 'auto' },
					1: { cellWidth: 60, halign: 'left' },
				},
				margin: { left: leftMargin, right: 20 },
			} );

			currentY = doc.lastAutoTable.finalY + 10;
		}
	}

	// Add spacing before legal information
	currentY += 10;

	// Check if currentY is too close to bottom, add new page if needed
	if ( currentY > 230 ) {
		doc.addPage();
		currentY = 20;
	}

	// Section heading - Legal information
	doc.setFontSize( 12 );
	doc.setFont( 'helvetica', 'bold' );
	doc.text( 'Legal Information', leftMargin, currentY );
	currentY += 7;

	// Legal information content - Helvetica with gray color
	doc.setFontSize( 10 );
	doc.setFont( 'helvetica', 'normal' );
	doc.setTextColor( 107, 114, 128 ); // #6B7280

	const formattedGenDate = formatDateTime( new Date(), {
		includeTimezone: true,
	} );

	doc.text(
		`Date of Generation: ${ formattedGenDate }`,
		leftMargin,
		currentY
	);
	currentY += 5;

	doc.text( `Website: ${ window.location.origin }`, leftMargin, currentY );
	currentY += 8;

	const legalInfoText = doc.splitTextToSize(
		'This document is automatically generated by the SureCookie plugin and serves as proof of user consent for cookie usage and data processing in accordance with GDPR and other applicable privacy regulations. The information contained in this document is accurate and complete to the best of our knowledge at the time of generation.',
		contentWidth
	);
	doc.text( legalInfoText, leftMargin, currentY );
	currentY += legalInfoText.length * 4 + 15;

	// Add footer with branding
	const pageHeight = doc.internal.pageSize.height;
	const footerY = pageHeight - 15;

	// Check if we need a new page for the footer
	if ( currentY > footerY - 10 ) {
		doc.addPage();
		currentY = 20;
	}

	doc.setFontSize( 8 );
	doc.setTextColor( 150, 150, 150 );
	doc.setFont( 'helvetica', 'italic' );

	// Load and add the SureCookieConsentLog icon
	const text = 'SureCookie';
	const fullText = 'Powered by SureCookie';

	// Calculate text positions
	const fullTextWidth = doc.getTextWidth( fullText );

	// Draw the text "Powered by © " first
	const baseTextX = rightMargin - fullTextWidth;
	doc.text( 'Powered by © ', baseTextX, footerY );

	// Calculate position for the icon (before 'SureCookie')
	const iconSize = 2.5; // Icon size
	const iconX = baseTextX + doc.getTextWidth( 'Powered by ' );
	const iconY = footerY - 2; // Slightly above baseline to center vertically

	// Load the PNG icon
	const img =
		typeof window !== 'undefined' && window.Image
			? new window.Image()
			: null;
	if ( img ) {
		img.src = SureCookieConsentLog;
		// Wait for the image to load before adding it to the PDF
		img.onload = function () {
			doc.addImage( img, 'PNG', iconX, iconY, iconSize, iconSize );
			// Draw the 'SureCookie' text after the icon
			doc.text( text, iconX + iconSize + 1, footerY );
			// Reset text color
			doc.setTextColor( 0, 0, 0 );
			// Save the PDF
			doc.save( `consent-proof-${ log.id || 'unknown' }.pdf` );
		};
		img.onerror = function () {
			// If image fails to load, draw text only
			// Draw the 'SureCookie' text after the icon position
			doc.text( text, iconX + iconSize + 1, footerY );
			// Reset text color
			doc.setTextColor( 0, 0, 0 );
			// Save the PDF
			doc.save( `consent-proof-${ log.id || 'unknown' }.pdf` );
		};
	} else {
		// If img is not available, draw text only
		// Draw the 'SureCookie' text after the icon position
		doc.text( text, iconX + iconSize + 1, footerY );
		// Reset text color
		doc.setTextColor( 0, 0, 0 );
		// Save the PDF
		doc.save( `consent-proof-${ log.id || 'unknown' }.pdf` );
	}
};

/**
 * Add the branded footer to the last page and save the PDF.
 *
 * @param {jsPDF}  doc      - jsPDF document instance
 * @param {number} currentY - Current Y position on the page
 * @param {string} filename - Output filename
 */
const addFooterAndSave = ( doc, currentY, filename ) => {
	const leftMargin = 20;
	const rightMargin = 190;
	const contentWidth = rightMargin - leftMargin;
	const pageHeight = doc.internal.pageSize.height;
	const footerY = pageHeight - 15;

	// Legal information section.
	if ( currentY > 230 ) {
		doc.addPage();
		currentY = 20;
	}

	doc.setFontSize( 12 );
	doc.setFont( 'helvetica', 'bold' );
	doc.setTextColor( 0, 0, 0 );
	doc.text( __( 'Legal Information', 'surecookie' ), leftMargin, currentY );
	currentY += 7;

	doc.setFontSize( 10 );
	doc.setFont( 'helvetica', 'normal' );
	doc.setTextColor( 107, 114, 128 );

	const formattedGenDate = formatDateTime( new Date(), {
		includeTimezone: true,
	} );

	doc.text(
		`${ __( 'Date of Generation', 'surecookie' ) }: ${ formattedGenDate }`,
		leftMargin,
		currentY
	);
	currentY += 5;

	doc.text(
		`${ __( 'Website', 'surecookie' ) }: ${ window.location.origin }`,
		leftMargin,
		currentY
	);
	currentY += 8;

	const legalInfoText = doc.splitTextToSize(
		__(
			'This document is automatically generated by the SureCookie plugin and serves as proof of user consent for cookie usage and data processing in accordance with GDPR and other applicable privacy regulations. The information contained in this document is accurate and complete to the best of our knowledge at the time of generation.',
			'surecookie'
		),
		contentWidth
	);
	doc.text( legalInfoText, leftMargin, currentY );
	currentY += legalInfoText.length * 4 + 15;

	// Footer branding.
	if ( currentY > footerY - 10 ) {
		doc.addPage();
	}

	doc.setFontSize( 8 );
	doc.setTextColor( 150, 150, 150 );
	doc.setFont( 'helvetica', 'italic' );

	const brandText = 'SureCookie';
	const fullText = 'Powered by SureCookie';
	const fullTextWidth = doc.getTextWidth( fullText );
	const baseTextX = rightMargin - fullTextWidth;
	doc.text( 'Powered by \u00A9 ', baseTextX, footerY );

	const iconSize = 2.5;
	const iconX = baseTextX + doc.getTextWidth( 'Powered by ' );
	const iconY = footerY - 2;

	const savePdf = () => {
		doc.text( brandText, iconX + iconSize + 1, footerY );
		doc.setTextColor( 0, 0, 0 );
		doc.save( filename );
	};

	const img =
		typeof window !== 'undefined' && window.Image
			? new window.Image()
			: null;

	if ( img ) {
		img.src = SureCookieConsentLog;
		img.onload = function () {
			doc.addImage( img, 'PNG', iconX, iconY, iconSize, iconSize );
			savePdf();
		};
		img.onerror = savePdf;
	} else {
		savePdf();
	}
};

/**
 * Generate a single PDF containing all consent logs for a session.
 *
 * @param {Array}  logs       - Array of consent log objects (same session_id)
 * @param {string} sessionId  - The session UUID
 * @param {Array}  categories - List of categories for name resolution
 */
export const generateSessionConsentLogPdf = (
	logs,
	sessionId,
	categories = []
) => {
	if ( ! logs || logs.length === 0 ) {
		return;
	}

	// Fallback to single-record export when only one log.
	if ( logs.length === 1 ) {
		generateConsentLogPdf( logs[ 0 ], categories );
		return;
	}

	// eslint-disable-next-line new-cap
	const doc = new jsPDF();
	const leftMargin = 20;
	const rightMargin = 190;
	const contentWidth = rightMargin - leftMargin;
	const pageBottom = 260; // Safe zone before needing a new page.
	let currentY = 20;

	// --- Title ---
	doc.setFontSize( 14 );
	doc.setFont( 'helvetica', 'bold' );
	doc.setTextColor( 0, 0, 0 );
	doc.text( __( 'PROOF OF CONSENT', 'surecookie' ), leftMargin, currentY );
	currentY += 10;

	// --- Legal disclaimer ---
	doc.setFontSize( 9 );
	doc.setFont( 'helvetica', 'normal' );
	const disclaimerText = doc.splitTextToSize(
		__(
			'This document serves as legal proof of consent given by the user in accordance with GDPR and other applicable privacy regulations.',
			'surecookie'
		),
		contentWidth
	);
	doc.text( disclaimerText, leftMargin, currentY );
	currentY += disclaimerText.length * 4 + 6;

	// --- Session summary ---
	doc.setFontSize( 12 );
	doc.setFont( 'helvetica', 'bold' );
	doc.text( __( 'Session Summary', 'surecookie' ), leftMargin, currentY );
	currentY += 2;

	// Compute date range from logs.
	const timestamps = logs
		.map( ( l ) => l.timestamp )
		.filter( Boolean )
		.sort();
	const dateRange =
		timestamps.length > 1
			? `${ formatDateTime( timestamps[ timestamps.length - 1 ], {
				includeTimezone: true,
			  } ) }  \u2014  ${ formatDateTime( timestamps[ 0 ], {
				includeTimezone: true,
			  } ) }`
			: formatDateTime( timestamps[ 0 ], { includeTimezone: true } ) ||
			  'N/A';

	autoTable( doc, {
		startY: currentY,
		head: [ [ __( 'Field', 'surecookie' ), __( 'Value', 'surecookie' ) ] ],
		body: [
			[ __( 'Session ID', 'surecookie' ), sessionId || 'N/A' ],
			[ __( 'Total Records', 'surecookie' ), String( logs.length ) ],
			[ __( 'Date Range', 'surecookie' ), dateRange ],
		],
		theme: 'grid',
		headStyles: TABLE_HEAD_STYLES,
		bodyStyles: TABLE_BODY_STYLES,
		alternateRowStyles: TABLE_ALT_ROW_STYLES,
		columnStyles: {
			0: { cellWidth: 60, fontStyle: 'normal' },
			1: { cellWidth: 'auto', fontStyle: 'normal' },
		},
		margin: { left: leftMargin, right: 20 },
	} );

	currentY = doc.lastAutoTable.finalY + 12;

	// --- Individual consent records ---
	logs.forEach( ( log, index ) => {
		// Check if we need a new page for the next record section.
		if ( currentY > pageBottom ) {
			doc.addPage();
			currentY = 20;
		}

		// Record heading.
		doc.setFontSize( 11 );
		doc.setFont( 'helvetica', 'bold' );
		doc.setTextColor( 31, 41, 55 );
		doc.text(
			`${ __( 'Consent Record', 'surecookie' ) } #${ index + 1 }`,
			leftMargin,
			currentY
		);
		currentY += 2;

		// Consent details table.
		const detailsBody = [
			[ __( 'Log ID', 'surecookie' ), log.id || 'N/A' ],
			[
				__( 'Timestamp', 'surecookie' ),
				formatDateTime( log.timestamp, { includeTimezone: true } ) ||
					'N/A',
			],
			[
				__( 'IP Address', 'surecookie' ),
				maskIpForDisplay( log.ip_address ),
			],
			[ __( 'Country', 'surecookie' ), log.country || 'N/A' ],
			[
				__( 'Consent Status', 'surecookie' ),
				getStatusDisplay( log.action || log.status || 'unknown' ),
			],
			[
				__( 'Consent Preset', 'surecookie' ),
				log.geo_preset_id || __( 'Default', 'surecookie' ),
			],
		];

		autoTable( doc, {
			startY: currentY,
			head: [
				[ __( 'Field', 'surecookie' ), __( 'Value', 'surecookie' ) ],
			],
			body: detailsBody,
			theme: 'grid',
			headStyles: TABLE_HEAD_STYLES,
			bodyStyles: TABLE_BODY_STYLES,
			alternateRowStyles: TABLE_ALT_ROW_STYLES,
			columnStyles: {
				0: { cellWidth: 60, fontStyle: 'normal' },
				1: { cellWidth: 'auto', fontStyle: 'normal' },
			},
			margin: { left: leftMargin, right: 20 },
		} );

		currentY = doc.lastAutoTable.finalY + 6;

		// Cookie preferences table.
		const preferences = log.preferences || {};
		if (
			preferences &&
			typeof preferences === 'object' &&
			Object.keys( preferences ).length > 0
		) {
			const preferencesData = [];
			for ( const [ category, accepted ] of Object.entries(
				preferences
			) ) {
				const categoryName = getCategoryName( category, categories );
				if (
					categoryName &&
					( accepted === true ||
						accepted === false ||
						accepted === 'true' ||
						accepted === 'false' )
				) {
					preferencesData.push( [
						categoryName,
						accepted || accepted === 'true'
							? __( 'Accepted', 'surecookie' )
							: __( 'Declined', 'surecookie' ),
					] );
				}
			}

			if ( preferencesData.length > 0 ) {
				if ( currentY > pageBottom ) {
					doc.addPage();
					currentY = 20;
				}

				doc.setFontSize( 10 );
				doc.setFont( 'helvetica', 'bold' );
				doc.setTextColor( 0, 0, 0 );
				doc.text(
					__( 'Cookie Preferences', 'surecookie' ),
					leftMargin,
					currentY
				);
				currentY += 2;

				autoTable( doc, {
					startY: currentY,
					head: [
						[
							__( 'Category', 'surecookie' ),
							__( 'Status', 'surecookie' ),
						],
					],
					body: preferencesData,
					theme: 'grid',
					headStyles: TABLE_HEAD_STYLES,
					bodyStyles: TABLE_BODY_STYLES,
					alternateRowStyles: TABLE_ALT_ROW_STYLES,
					columnStyles: {
						0: { cellWidth: 'auto' },
						1: { cellWidth: 60, halign: 'left' },
					},
					margin: { left: leftMargin, right: 20 },
				} );

				currentY = doc.lastAutoTable.finalY + 10;
			}
		}

		// Add separator line between records (except after the last).
		if ( index < logs.length - 1 ) {
			if ( currentY > pageBottom ) {
				doc.addPage();
				currentY = 20;
			} else {
				doc.setDrawColor( 200, 200, 200 );
				doc.line( leftMargin, currentY, rightMargin, currentY );
				currentY += 8;
			}
		}
	} );

	// --- Legal section + footer + save ---
	currentY += 10;
	const shortId = sessionId ? sessionId.substring( 0, 8 ) : 'unknown';
	addFooterAndSave( doc, currentY, `consent-proof-session-${ shortId }.pdf` );
};
