import { __ } from '@wordpress/i18n';
import {
	useState,
	useEffect,
	useRef,
	createInterpolateElement,
} from '@wordpress/element';
import { Button, Text } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import ActionCard from '@/components/ActionCard';
import { PageContentWrapper } from '@/admin/components';
import { RefreshCcw } from 'lucide-react';
import { Tooltip } from '@/components';
import { Notice } from '@/shared';
import CustomCSSSkeleton from './CustomCSSSkeleton';

const CustomCSS = () => {
	const {
		getCurrentValue,
		updateSetting,
		isLoaded,
		isLoading,
		isError,
		settings,
		saveSettings,
	} = useSettings();
	const [ customCSS, setCustomCSS ] = useState( '' );
	const textareaRef = useRef( null );
	const editorRef = useRef( null );

	useEffect( () => {
		if ( isLoaded ) {
			const savedCSS = getCurrentValue( 'custom_css' ) || '';
			setCustomCSS( savedCSS );
		}
	}, [ isLoaded, settings ] );

	useEffect( () => {
		// Initialize CodeMirror when component mounts and wp.CodeMirror is available
		if (
			textareaRef.current &&
			window.wp &&
			window.wp.CodeMirror &&
			! editorRef.current
		) {
			const editorSettings = window.wp.codeEditor.defaultSettings
				? { ...window.wp.codeEditor.defaultSettings }
				: {};

			editorSettings.codemirror = {
				...( editorSettings.codemirror || {} ),
				placeholder:
					'/* Enter your custom CSS here */\n.surecookie-banner {\n  color: red !important;\n  /* Use !important to override inline styles */\n}',
			};

			editorRef.current = window.wp.codeEditor.initialize(
				textareaRef.current,
				editorSettings
			);

			// Set initial value
			if ( editorRef.current && editorRef.current.codemirror ) {
				editorRef.current.codemirror.setValue( customCSS );

				// Listen for changes
				editorRef.current.codemirror.on(
					'change',
					( _instance, changeObj ) => {
						if ( changeObj?.origin === 'setValue' ) {
							return;
						}

						const value = editorRef.current.codemirror.getValue();
						setCustomCSS( value );
						updateSetting( 'custom_css', value );
					}
				);
			}
		}

		// Cleanup
		return () => {
			if ( editorRef.current && editorRef.current.codemirror ) {
				editorRef.current.codemirror.toTextArea();
				editorRef.current = null;
			}
		};
	}, [ isLoaded ] );

	// Update CodeMirror when customCSS changes externally
	useEffect( () => {
		if (
			editorRef.current &&
			editorRef.current.codemirror &&
			editorRef.current.codemirror.getValue() !== customCSS
		) {
			editorRef.current.codemirror.setValue( customCSS );
		}
	}, [ customCSS ] );

	const handleCSSChange = ( e ) => {
		const code = e.target.value;
		setCustomCSS( code );
		updateSetting( 'custom_css', code );
	};

	const handleReset = async () => {
		if (
			! confirm(
				__(
					'Are you sure you want to reset custom CSS? This will remove all your custom styles.',
					'surecookie'
				)
			)
		) {
			return;
		}

		setCustomCSS( '' );
		updateSetting( 'custom_css', '' );
		await saveSettings();
		alert(
			__(
				'Custom CSS has been reset. The banner will now use default styles.',
				'surecookie'
			)
		);
	};

	return (
		<PageContentWrapper
			pageTitle={ __( 'Custom CSS', 'surecookie' ) }
			pageDescription={ __(
				'Add custom CSS to style your cookie banner. Changes will be reflected in both preview and frontend after saving.',
				'surecookie'
			) }
		>
			{ isLoading ? (
				<CustomCSSSkeleton />
			) : isError ? (
				<Notice
					color="error"
					showIcon
					title={ __( 'Failed to load settings', 'surecookie' ) }
					message={ __(
						'An error occurred while loading settings. Please refresh the page to try again.',
						'surecookie'
					) }
				/>
			) : (
				<>
					<div className="space-y-2">
						<div className="flex items-center justify-between">
							<Text
								as="label"
								size={ 14 }
								weight={ 500 }
								color="primary"
								htmlFor="css-editor"
							>
								{ __( 'CSS Code Editor', 'surecookie' ) }
							</Text>
							<Tooltip
								content={ __(
									'Reset Custom CSS',
									'surecookie'
								) }
							>
								<Button
									variant="ghost"
									icon={
										<RefreshCcw className="!w-4 !h-4" />
									}
									onClick={ handleReset }
									disabled={ ! customCSS }
									className="p-0"
								/>
							</Tooltip>
						</div>
						<div className="border border-border-subtle rounded-md overflow-hidden">
							<textarea
								ref={ textareaRef }
								id="custom-css-editor"
								className="w-full h-96 p-4 font-mono text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500"
								value={ customCSS }
								onChange={ handleCSSChange }
							/>
						</div>
						<Text as="p" size={ 14 } color="help" className="mb-3">
							{ createInterpolateElement(
								__(
									'Write your custom CSS below. Use <strong>!important</strong> to override inline styles.<br />You can target banner elements using classes like <strong>.surecookie-banner</strong>, <strong>.surecookie-accept-btn</strong>, etc.',
									'surecookie'
								),
								{
									strong: (
										<strong className="text-text-primary font-normal" />
									),
									br: <br />,
								}
							) }
						</Text>
					</div>

					<div className="mt-4 p-4 bg-background-secondary border border-border-subtle rounded-lg space-y-1.5">
						<Text size={ 14 } weight={ 600 } color="primary">
							{ createInterpolateElement(
								__( '<span></span> Quick Tips:', 'surecookie' ),
								{
									span: <span>💡</span>,
								}
							) }
						</Text>
						<ul className="ml-3 space-y-0.5 list-disc list-inside">
							{ [
								__(
									'Use <b>.surecookie-banner</b> to target the cookie banner (works in both preview and frontend)',
									'surecookie'
								),
								__(
									'Use <b>.surecookie-accept-btn</b>, <b>.surecookie-decline-btn</b> for buttons',
									'surecookie'
								),
								__(
									'Important: Use <b>!important</b> to override inline styles',
									'surecookie'
								),
								__(
									'Changes take effect after clicking "Save Changes" below',
									'surecookie'
								),
								__(
									'Your CSS is saved and will persist after page refresh',
									'surecookie'
								),
							].map( ( tip, index ) => (
								<li key={ index } className="m-0">
									<Text
										as="p"
										className="inline-block"
										size={ 14 }
										weight={ 400 }
										color="secondary"
									>
										{ createInterpolateElement( tip, {
											b: (
												<Text
													as="b"
													color="primary"
													size={ 14 }
													weight={ 500 }
												/>
											),
										} ) }
									</Text>
								</li>
							) ) }
						</ul>
					</div>

					<ActionCard />
				</>
			) }
		</PageContentWrapper>
	);
};

export default CustomCSS;
