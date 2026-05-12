import { __ } from '@wordpress/i18n';
import { applyFilters } from '@wordpress/hooks';
import {
	Shield,
	GalleryVerticalEnd,
	Scan,
	Cookie,
	FileText,
	Logs,
	Settings,
	Earth,
	SlidersHorizontal,
} from 'lucide-react';

/**
 * @typedef {Object} NavLinkItem Type for a navigation link item.
 * @property {string}                      label            - The label for the link.
 * @property {string}                      path             - The path for the link.
 * @property {import('react').ElementType} icon             - The icon for the link.
 * @property {boolean}                     [withoutSidebar] - Whether the link should be displayed without a sidebar.
 * @property {boolean}                     [fullWidth]      - Whether the link should be displayed with full width.
 * @property {NavLinkItem[]}               [submenu]        - Submenu items for the link.
 */

/**
 * @typedef {Object} NavLink Type for a navigation link.
 * @property {string}        section   - The section
 * @property {string}        sectionId - The section ID
 * @property {NavLinkItem[]} links     - The links
 */

/**
 * Get the base navigation links for the admin app.
 *
 * @return {NavLink[]} Navigation links.
 */
export const getNavLinks = () => {
	const links = [
		{
			section: __( 'Dashboard', 'surecookie' ),
			sectionId: 'dashboard',
			links: [
				{
					label: __( 'Dashboard', 'surecookie' ),
					path: '/dashboard',
					icon: Shield,
					withoutSidebar: true,
				},
			],
		},
		{
			section: __( 'Cookie Manager', 'surecookie' ),
			sectionId: 'cookie-manager',
			links: [
				{
					label: __( 'Cookie Scanner', 'surecookie' ),
					path: '/cookie-manager/scan',
					icon: Scan,
				},
				{
					label: __( 'All Cookies', 'surecookie' ),
					path: '/cookie-manager/create',
					icon: Cookie,
					fullWidth: true,
				},
				{
					label: __( 'Cookie Policy', 'surecookie' ),
					path: '/cookie-manager/cookie-policy',
					icon: FileText,
				},
			],
		},
		{
			section: __( 'Settings', 'surecookie' ),
			sectionId: 'settings',
			links: [
				{
					label: __( 'Banner', 'surecookie' ),
					path: '/banner',
					icon: GalleryVerticalEnd,
					submenu: [
						{
							path: '/banner/content',
							label: __( 'Content', 'surecookie' ),
						},
						{
							path: '/banner/layout',
							label: __( 'Layout', 'surecookie' ),
						},
						{
							path: '/banner/re-consent',
							label: __( 'Re-Consent', 'surecookie' ),
						},
						{
							path: '/banner/custom-css',
							label: __( 'Custom CSS', 'surecookie' ),
						},
					],
				},
				{
					label: __( 'General Settings', 'surecookie' ),
					path: '/settings/general',
					icon: Settings,
				},
				{
					label: __( 'Geographic Targeting', 'surecookie' ),
					path: '/settings/geo-rules',
					icon: Earth,
				},
				{
					label: __( 'Advanced Settings', 'surecookie' ),
					path: '/settings/advanced',
					icon: SlidersHorizontal,
					submenu: [
						{
							path: '/settings/advanced/resource-blocking',
							label: __( 'Resource Blocking', 'surecookie' ),
						},
						{
							path: '/settings/advanced/google-consent-mode',
							label: __( 'Google Consent Mode', 'surecookie' ),
						},
					],
				},
			],
		},
		{
			section: __( 'Logs', 'surecookie' ),
			sectionId: 'analytics',
			links: [
				{
					label: __( 'Consent Logs', 'surecookie' ),
					path: '/analytics/logs',
					icon: Logs,
					fullWidth: true,
					withoutSidebar: true,
				},
			],
		},
	];

	const filteredLinks = applyFilters( 'surecookie.adminNavLinks', links );
	return Array.isArray( filteredLinks ) ? filteredLinks : links;
};
