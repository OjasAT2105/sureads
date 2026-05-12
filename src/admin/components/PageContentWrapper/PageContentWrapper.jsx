import { cn, PageHeader } from '@/shared';

/**
 * PageContentWrapper component to standardize page layout with header and content styling.
 *
 * @param {Object}                               props                           Component props.
 * @param {import('react').ReactNode}            props.pageTitle                 Title of the page.
 * @param {import('react').ReactNode}            props.pageDescription           Description of the page.
 * @param {import('react').ReactNode}            props.children                  Child components to be rendered inside the wrapper.
 * @param {string}                               [props.className]               Additional class names for the outer wrapper div.
 * @param {string}                               [props.contentWrapperClassName] Additional class names for the content wrapper div.
 * @param {import('react').ReactNode | Function} [props.renderActions]           Optional render prop for additional header actions.
 * @param {import('react').ReactNode}            [props.renderNotice]            Optional notice component to be displayed above the content.
 * @return {JSX.Element} The PageContentWrapper component.
 */
const PageContentWrapper = ( {
	pageTitle,
	pageDescription,
	children,
	className,
	contentWrapperClassName,
	renderActions,
	renderNotice,
	...props
} ) => {
	return (
		<div className={ cn( 'space-y-6', className ) }>
			<div className="flex items-start justify-between gap-2">
				<PageHeader
					title={ pageTitle }
					description={ pageDescription }
				/>
				{ /* Additional header actions can be added here if needed */ }
				{ typeof renderActions === 'function'
					? renderActions()
					: renderActions }
			</div>
			{ typeof renderNotice === 'function'
				? renderNotice()
				: renderNotice }
			<div
				className={ cn(
					'bg-background-primary border border-border-subtle rounded-lg shadow-sm p-6 space-y-6',
					props?.contentWrapperClassName
				) }
			>
				{ children }
			</div>
		</div>
	);
};

export default PageContentWrapper;
