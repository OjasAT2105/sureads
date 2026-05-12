import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { Button, Dialog, Text, toast } from '@bsf/force-ui';
import { Notice } from '@/components';
import { useConflictingPlugins, useDeactivatePlugin } from '../../query/hooks';

const ConflictingPlugins = () => {
	const [ dialogOpen, setDialogOpen ] = useState( false );
	const [ deactivatingPlugin, setDeactivatingPlugin ] = useState( null );

	// Use query hook for fetching conflicting plugins
	const { data: conflictingPlugins = [], isLoading: loading } =
		useConflictingPlugins();

	// Use mutation hook for deactivating plugins
	const { mutateAsync: deactivatePlugin } = useDeactivatePlugin();

	const handleDeactivatePlugin = async ( pluginPath ) => {
		setDeactivatingPlugin( pluginPath );
		try {
			await deactivatePlugin( pluginPath );

			toast.success(
				__( 'Plugin deactivated successfully.', 'surecookie' ),
				conflictingPlugins?.length === 1 && {
					description: __(
						'Deactivation successful. Reloading the page in 3 seconds.',
						'surecookie'
					),
				}
			);

			if ( conflictingPlugins.length <= 1 ) {
				// Reload the page after a short delay to show changes
				setTimeout( () => {
					window.location.reload();
				}, 3000 );
			}
		} catch {
			// Keep dialog open and show error by resetting the deactivating state
			setDeactivatingPlugin( null );
			toast.error( __( 'Failed to deactivate plugin.', 'surecookie' ), {
				description: __(
					'The plugin could not be deactivated. Please try again.',
					'surecookie'
				),
			} );
		} finally {
			if ( conflictingPlugins.length <= 1 ) {
				setDialogOpen( false );
			}
			setDeactivatingPlugin( null );
		}
	};

	if ( loading ) {
		return null;
	}

	if ( conflictingPlugins.length === 0 ) {
		return null;
	}

	return (
		<>
			<Notice
				title={ __( 'Conflicting Plugins Detected.', 'surecookie' ) }
				description={ __(
					"It's recommended to deactivate them to avoid issues.",
					'surecookie'
				) }
				buttonText={ __( 'Deactivate Plugin', 'surecookie' ) }
				onButtonClick={ () => setDialogOpen( true ) }
			/>
			<Dialog
				design="simple"
				exitOnEsc
				scrollLock
				open={ dialogOpen }
				setOpen={ setDialogOpen }
			>
				<Dialog.Backdrop />
				<Dialog.Panel className="w-141.5">
					<Dialog.Header>
						<div className="flex items-center justify-between">
							<Dialog.Title>
								{ __(
									'Conflicting Plugins Detected',
									'surecookie'
								) }
							</Dialog.Title>
							<Dialog.CloseButton />
						</div>
						<Dialog.Description>
							{ __(
								"The following plugins may conflict with SureCookie. It's recommended to deactivate them to avoid issues.",
								'surecookie'
							) }
						</Dialog.Description>
					</Dialog.Header>
					<Dialog.Body>
						<div className="space-y-3">
							{ conflictingPlugins.map( ( plugin ) => (
								<div
									key={ plugin.path }
									className="flex items-center justify-between p-2.5 bg-primary border border-border-subtle rounded-md mb-3 last:mb-0"
								>
									<div className="flex items-center gap-4">
										<div className="p-1.5 shrink-0 bg-background-primary rounded overflow-hidden border border-border-subtle flex items-center justify-center shadow-sm">
											<img
												src={ plugin.icon }
												alt={ plugin.name }
												className="shrink-0 w-6 h-6 object-cover"
												onError={ ( event ) => {
													const currentSrc =
														event.target.src;
													const slug =
														plugin.path.includes(
															'/'
														)
															? plugin.path.split(
																'/'
															  )[ 0 ]
															: plugin.path.replace(
																'.php',
																''
															  );

													if (
														currentSrc.includes(
															'/assets/icon-256x256.png'
														)
													) {
														event.target.src = `https://ps.w.org/${ slug }/assets/icon-128x128.png`;
													} else if (
														currentSrc.includes(
															'/assets/icon-128x128.png'
														)
													) {
														event.target.src = `https://ps.w.org/${ slug }/icon-256x256.png`;
													} else if (
														currentSrc.includes(
															'/icon-256x256.png'
														)
													) {
														event.target.src = `https://ps.w.org/${ slug }/icon-128x128.png`;
													} else if (
														! currentSrc.includes(
															'geopattern-icon'
														)
													) {
														event.target.src = `https://s.w.org/plugins/geopattern-icon/${ slug }.svg`;
													} else {
														event.target.onerror =
															null;
													}
												} }
											/>
										</div>
										<div className="space-y-0.5">
											<Text
												as="span"
												size={ 14 }
												weight={ 500 }
												color="primary"
												className="block"
											>
												{ plugin.name }
											</Text>
											<Text
												as="span"
												size={ 12 }
												weight={ 400 }
												color="help"
												className="block"
											>
												{ __(
													'Version:',
													'surecookie'
												) }{ ' ' }
												{ plugin.version }
											</Text>
										</div>
									</div>
									<Button
										variant="secondary"
										size="sm"
										onClick={ () =>
											handleDeactivatePlugin(
												plugin.path
											)
										}
										disabled={
											deactivatingPlugin === plugin.path
										}
									>
										{ deactivatingPlugin === plugin.path
											? __(
												'Deactivating…',
												'surecookie'
											  )
											: __( 'Deactivate', 'surecookie' ) }
									</Button>
								</div>
							) ) }
						</div>
					</Dialog.Body>
					<Dialog.Footer className="p-5">
						<Button
							variant="outline"
							onClick={ () => setDialogOpen( false ) }
						>
							{ __( 'Close', 'surecookie' ) }
						</Button>
					</Dialog.Footer>
				</Dialog.Panel>
			</Dialog>
		</>
	);
};

export default ConflictingPlugins;
