import { useState, useEffect } from '@wordpress/element';
import { Sidebar, Accordion } from '@bsf/force-ui';
import { cn } from '@/shared/utils';

/**
 * Navigation Link Component
 *
 * @param {Object}                    props                  - Props object
 * @param {string}                    props.path             - Navigation path
 * @param {import('react').ReactNode} props.children         - Child elements
 * @param {Function}                  props.handlePathChange - Path change handler
 * @param {string}                    props.activePath       - Active path
 */
export const NavLink = ( { path, children, handlePathChange, activePath } ) => {
	const isActive = activePath === path;

	return (
		<button
			onClick={ () => handlePathChange( path ) }
			className={ cn(
				'flex items-center justify-start gap-2.5 py-2 pl-2.5 pr-2 text-text-secondary [&_svg]:text-icon-secondary hover:bg-background-secondary rounded-md text-base font-normal no-underline cursor-pointer focus:outline-none focus:shadow-none transition ease-in-out duration-150 [&_svg]:size-5 w-full text-left submenu-item',
				isActive &&
					'bg-background-secondary text-text-primary [&_svg]:text-[#377A00] active-submenu-item'
			) }
			role="menuitem"
			tabIndex={ 0 }
		>
			{ children }
		</button>
	);
};

/**
 * Submenu Accordion Component
 *
 * @param {Object}                    props                  - Props object
 * @param {string}                    props.label            - Accordion label
 * @param {import('react').ReactNode} props.icon             - Icon component
 * @param {Array}                     props.submenu          - Submenu items
 * @param {Function}                  props.handlePathChange - Path change handler
 * @param {string}                    props.activePath       - Active path
 */
export const SubmenuAccordion = ( {
	label,
	icon: Icon,
	submenu,
	handlePathChange,
	activePath,
} ) => {
	const isRouteActive = submenu?.some(
		( item ) => activePath === item.path
	);

	const [ isOpen, setIsOpen ] = useState( isRouteActive );

	useEffect( () => {
		setIsOpen( isRouteActive );
	}, [ isRouteActive ] );

	return (
		<Accordion.Item isOpen={ isOpen } className="border-0">
			<Accordion.Trigger
				tag="div"
				iconType="arrow"
				className={ cn(
					'p-2 pl-2.5 text-base font-normal [&_svg]:text-icon-secondary hover:bg-background-primary rounded-md no-underline cursor-pointer focus:outline-none focus:shadow-none transition ease-in-out duration-150 [&_svg]:size-5 [&_div]:font-normal [&_div]:text-text-secondary',
					isOpen && '[&_.surecookie-submenu-icon]:text-[#377A00] [&_div]:text-text-primary'
				) }
				aria-label={ `${ label } submenu` }
				onClick={ ( event ) => {
					event.preventDefault();
					event.stopPropagation();

					if ( ! submenu?.length || ! submenu[ 0 ]?.path ) {
						return;
					}

					if ( isOpen ) {
						setIsOpen( false );
					} else {
						setIsOpen( true );
						handlePathChange( submenu[ 0 ].path );
					}
				} }
			>
				{ Icon && (
					<Icon className="size-4 surecookie-submenu-icon" />
				) }
				{ label }
			</Accordion.Trigger>
			<Accordion.Content className="p-2 [&>div]:pb-0">
				<div
					className="border-l border-solid border-r-0 border-t-0 border-b-0 border-border-subtle pl-2 ml-1 space-y-0.5"
					role="menu"
				>
					{ submenu.map(
						( { path, label: subLabel, icon: SubIcon } ) => (
							<NavLink
								key={ path }
								path={ path }
								handlePathChange={ handlePathChange }
								activePath={ activePath }
							>
								{ SubIcon && <SubIcon className="size-4" /> }
								{ subLabel }
							</NavLink>
						)
					) }
				</div>
			</Accordion.Content>
		</Accordion.Item>
	);
};

/**
 * Sidebar Section Component
 *
 * @param {Object}   root0                  - Props object
 * @param {string}   root0.section          - Section name
 * @param {Array}    root0.links            - Navigation links
 * @param {Function} root0.handlePathChange - Path change handler
 * @param {string}   root0.activePath       - Active path
 */
export const SidebarSection = ( {
	section,
	links,
	handlePathChange,
	activePath,
} ) => {
	if ( ! links?.length ) {
		return null;
	}

	return (
		<Sidebar.Item
			key={ section }
			arrow
			heading={ section }
			open={ true }
			className="space-y-0.5"
		>
			{ links.map( ( { path, label, icon: Icon, submenu } ) =>
				submenu ? (
					<SubmenuAccordion
						key={ path || label }
						label={ label }
						icon={ Icon }
						submenu={ submenu }
						handlePathChange={ handlePathChange }
						activePath={ activePath }
					/>
				) : (
					<NavLink
						key={ path }
						path={ path }
						handlePathChange={ handlePathChange }
						activePath={ activePath }
					>
						{ Icon && <Icon className="size-4" /> }
						{ label }
					</NavLink>
				)
			) }
		</Sidebar.Item>
	);
};

/**
 * Sidebar Navigation Component
 *
 * @param {Object}   root0                  - Props object
 * @param {Array}    root0.navLinks         - Navigation links
 * @param {Function} root0.handlePathChange - Path change handler
 * @param {string}   root0.activePath       - Active path
 */
const SidebarNavigation = ( {
	navLinks = [],
	handlePathChange,
	activePath,
} ) => {
	return (
		<div className="h-full w-full">
			<Sidebar borderOn className="!h-full w-full p-4">
				<Sidebar.Body>
					<Sidebar.Item
						role="navigation"
						aria-label="Main Navigation"
					>
						{ navLinks.map( ( { section, links } ) => (
							<SidebarSection
								key={ section }
								section={ section }
								links={ links }
								handlePathChange={ handlePathChange }
								activePath={ activePath }
							/>
						) ) }
					</Sidebar.Item>
				</Sidebar.Body>
			</Sidebar>
		</div>
	);
};

export default SidebarNavigation;
