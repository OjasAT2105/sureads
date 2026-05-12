import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { Button, Text } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import { cn, filterButtonOrder, isAcceptAllVisible } from '@/shared';

const ButtonOrder = () => {
	const { getCurrentValue, updateSetting } = useSettings();
	const [ buttonOrder, setButtonOrder ] = useState( [
		'accept_all',
		'accept',
		'preferences',
		'decline',
	] );
	const [ draggedItem, setDraggedItem ] = useState( null );
	const [ dropTarget, setDropTarget ] = useState( null );

	const isProActive = Boolean( window.surecookieAdminData?.is_pro_active );

	// Read reactive setting values OUTSIDE useEffect so the dep array tracks
	// actual changes (the getCurrentValue function reference is stable from
	// context and would never trigger a re-run if used as the only dep).
	const savedOrderValue = getCurrentValue( 'button_order' );
	const acceptAllEnabled = isAcceptAllVisible( {
		accept_all_enabled: getCurrentValue( 'accept_all_enabled' ),
	} );

	useEffect( () => {
		const savedOrder =
			savedOrderValue || 'accept_all,accept,preferences,decline';
		const buttonOrderArray = filterButtonOrder( savedOrder, {
			acceptAllEnabled,
		} );

		if ( ! buttonOrderArray.includes( 'preferences' ) ) {
			buttonOrderArray.push( 'preferences' );
		}

		// When the toggle is on but accept_all was stripped from storage by an
		// older buggy build (see handleDrop below), restore it at the tail so
		// admins can reorder without re-saving settings.
		if ( acceptAllEnabled && ! buttonOrderArray.includes( 'accept_all' ) ) {
			buttonOrderArray.push( 'accept_all' );
		}

		setButtonOrder( buttonOrderArray );
	}, [ savedOrderValue, acceptAllEnabled ] );

	const buttonLabels = {
		decline: __( 'Decline', 'surecookie' ),
		preferences: __( 'Preferences', 'surecookie' ),
		accept: __( 'Only Essential', 'surecookie' ),
		accept_all: __( 'Accept All', 'surecookie' ),
	};

	const handleDragStart = ( event, index ) => {
		setDraggedItem( index );
		event.dataTransfer.effectAllowed = 'move';
	};

	const handleDragEnd = () => {
		setDraggedItem( null );
		setDropTarget( null );
	};

	const handleDragOver = ( event ) => {
		event.preventDefault();
		event.dataTransfer.dropEffect = 'move';
	};

	const handleDragEnter = ( index ) => {
		if ( draggedItem !== null && draggedItem !== index ) {
			setDropTarget( index );
		}
	};

	const handleDragLeave = () => {
		setDropTarget( null );
	};

	const handleDrop = ( event, dropIndex ) => {
		event.preventDefault();
		if ( draggedItem === null ) {
			return;
		}

		const newOrder = [ ...buttonOrder ];
		const draggedButton = newOrder[ draggedItem ];
		newOrder.splice( draggedItem, 1 );
		newOrder.splice( dropIndex, 0, draggedButton );

		if ( ! newOrder.includes( 'preferences' ) ) {
			newOrder.push( 'preferences' );
		}

		// Persist the full order. Render-time filtering (PublicApp / PreviewBanner)
		// handles whether accept_all is actually shown — so the admin's custom
		// ordering is preserved across toggle-off/on cycles.
		setButtonOrder( newOrder );
		updateSetting( 'button_order', newOrder.join( ',' ) );

		setDraggedItem( null );
		setDropTarget( null );
	};

	return (
		<div className="space-y-2">
			<Text
				size={ 14 }
				weight={ 500 }
				color="primary"
				className="inline-block mb-3"
			>
				{ __( 'Button Order', 'surecookie' ) }
			</Text>
			<div className="flex items-center gap-3">
				{ buttonOrder.map( ( button, index ) => (
					<Button
						key={ button }
						draggable
						onDragStart={ ( event ) =>
							handleDragStart( event, index )
						}
						onDragEnd={ handleDragEnd }
						onDragOver={ handleDragOver }
						onDragEnter={ () => handleDragEnter( index ) }
						onDragLeave={ handleDragLeave }
						onDrop={ ( event ) => handleDrop( event, index ) }
						variant="outline"
						size="md"
						className={ cn(
							'cursor-move transition-all duration-200',
							draggedItem === index && 'opacity-50 scale-95',
							dropTarget === index &&
								'ring-2 ring-brand-primary-600 ring-offset-2'
						) }
					>
						{ buttonLabels[ button ] }
					</Button>
				) ) }
			</div>
			<Text size={ 12 } color="help">
				{ isProActive
					? __(
						'Drag and drop to reorder buttons. This order can be overridden per Geographic Targeting Rule.',
						'surecookie'
					  )
					: __( 'Drag and drop to reorder buttons.', 'surecookie' ) }
			</Text>
		</div>
	);
};

export default ButtonOrder;
