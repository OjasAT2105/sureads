import { __ } from '@wordpress/i18n';
import { useId } from '@wordpress/element';
import { Drawer, Button, Loader, Text } from '@bsf/force-ui';
import { cn } from '@/shared/utils';

const TIMING = {
	DRAWER_ANIMATION_DURATION: 150,
	FOCUS_DELAY: 200,
};

/**
 * Generic drawer layout wrapper for entity forms.
 * Handles drawer chrome (header, footer, animations) and provides a consistent structure.
 *
 * @example
 * // Category drawer
 * <EntityDrawer
 *   isOpen={drawer.isOpen}
 *   setIsOpen={drawer.setIsOpen}
 *   title={mode === 'edit' ? 'Edit Category' : 'Add New Category'}
 *   saveLabel={mode === 'edit' ? 'Save' : 'Add Category'}
 *   onSave={handleSave}
 *   onCancel={handleCancel}
 *   isSaving={isSaving}
 * >
 *   <Input {...register('name')} />
 *   <TextArea {...register('description')} />
 * </EntityDrawer>
 *
 * @param {Object}                    props                   - Component props.
 * @param {boolean}                   props.isOpen            - Whether the drawer is open.
 * @param {Function}                  props.setIsOpen         - Function to set drawer open state.
 * @param {string}                    props.title             - Drawer header title.
 * @param {string}                    [props.description]     - Drawer header description.
 * @param {string}                    [props.saveLabel]       - Save button label. Defaults to 'Save'.
 * @param {string}                    [props.cancelLabel]     - Cancel button label. Defaults to 'Cancel'.
 * @param {Function}                  props.onSave            - Handler called when save button is clicked.
 * @param {Function}                  props.onCancel          - Handler called when cancel button is clicked.
 * @param {boolean}                   [props.isSaving]        - Whether save operation is in progress.
 * @param {string}                    [props.bodyClassName]   - Additional className for Drawer.Body.
 * @param {string}                    [props.panelClassName]  - Additional className for Drawer.Panel.
 * @param {string}                    [props.headerClassName] - Additional className for Drawer.Header.
 * @param {import('react').ReactNode} props.children          - Form fields to render in body.
 * @return {JSX.Element} The entity drawer layout component.
 */
const EntityDrawer = ( {
	isOpen,
	setIsOpen,
	title,
	description,
	saveLabel,
	cancelLabel,
	onSave,
	onCancel,
	isSaving = false,
	bodyClassName = 'overflow-x-hidden py-6 px-5 space-y-4 flex-none',
	panelClassName = '',
	headerClassName = '',
	children,
} ) => {
	const titleId = useId();

	const handleSaveClick = () => {
		if ( typeof onSave !== 'function' || isSaving ) {
			return;
		}
		onSave();
	};

	const handleCancelClick = () => {
		if ( typeof onCancel !== 'function' || isSaving ) {
			return;
		}
		onCancel();
	};

	return (
		<Drawer
			design="simple"
			exitOnEsc
			position="right"
			scrollLock
			setOpen={ setIsOpen }
			open={ isOpen }
			transitionDuration={ TIMING.DRAWER_ANIMATION_DURATION / 1000 }
			className="z-999999"
		>
			<Drawer.Panel
				className={ cn( 'overflow-y-auto max-h-full', panelClassName ) }
				aria-labelledby={ titleId }
			>
				<Drawer.Header
					className={ cn(
						'border-b border-border-subtle',
						headerClassName
					) }
				>
					<div className="flex items-center justify-between">
						<Drawer.Title id={ titleId }>{ title }</Drawer.Title>
						<Drawer.CloseButton />
					</div>
					{ description && (
						<Text as="p" size={ 12 } color="tertiary">
							{ description }
						</Text>
					) }
				</Drawer.Header>

				<Drawer.Body className={ bodyClassName }>
					{ children }
				</Drawer.Body>

				{ onSave && onCancel && (
					<Drawer.Footer className="mt-0 justify-start pt-2">
						<Button
							size="sm"
							onClick={ handleSaveClick }
							variant="primary"
							icon={
								isSaving ? <Loader variant="secondary" /> : null
							}
							iconPosition="left"
						>
							{ saveLabel || __( 'Save', 'surecookie' ) }
						</Button>
						<Button
							size="sm"
							onClick={ handleCancelClick }
							variant="outline"
						>
							{ cancelLabel || __( 'Cancel', 'surecookie' ) }
						</Button>
					</Drawer.Footer>
				) }
			</Drawer.Panel>
			<Drawer.Backdrop />
		</Drawer>
	);
};

export default EntityDrawer;
