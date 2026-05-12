import { __ } from '@wordpress/i18n';
import {
	useState,
	useLayoutEffect,
	createInterpolateElement,
} from '@wordpress/element';
import { Text, RadioButton, Input } from '@bsf/force-ui';
import { useSettings } from '@/contexts/SettingsContext';
import ButtonOrder from '@/components/ButtonOrder';
import ActionCard from '@/components/ActionCard';
import { MediaPreview, PageContentWrapper } from '@/admin/components';
import { COLOR_PALETTES } from '@/shared/utils/constants';
import { cn, Notice } from '@/shared';
import BannerLayoutSkeleton from './BannerLayoutSkeleton';

const BannerLayout = () => {
	const { getCurrentValue, updateSetting, isLoading, isError } =
		useSettings();
	const [ noticeType, setNoticeType ] = useState( 'box' );
	const [ noticePosition, setNoticePosition ] = useState( 'bottom-right' );
	const [ bannerWidth, setBannerWidth ] = useState( '576' );
	const [ selectedPalette, setSelectedPalette ] = useState( 'default' );
	const [ bannerAnimation, setBannerAnimation ] = useState( 'fade' );

	useLayoutEffect( () => {
		const type = getCurrentValue( 'notice_type' ) || 'box';
		const position =
			getCurrentValue( 'notice_position' ) ||
			( type === 'box' ? 'middle' : 'bottom-left' );
		const width = getCurrentValue( 'banner_width' ) || '576';
		const palette = getCurrentValue( 'color_palette' ) || 'default';
		const animation = getCurrentValue( 'banner_animation' ) || 'fade';
		setNoticeType( type );
		setNoticePosition( position );
		setBannerWidth( width );
		setSelectedPalette( palette );
		setBannerAnimation( animation );
	}, [
		getCurrentValue( 'notice_type' ),
		getCurrentValue( 'notice_position' ),
		getCurrentValue( 'banner_width' ),
		getCurrentValue( 'color_palette' ),
		getCurrentValue( 'banner_animation' ),
	] );

	const handleNoticeTypeChange = ( value ) => {
		setNoticeType( value );
		updateSetting( 'notice_type', value );

		if ( value === 'banner' ) {
			setNoticePosition( 'bottom' );
			updateSetting( 'notice_position', 'bottom' );
		} else if ( value === 'box' ) {
			setNoticePosition( 'bottom-right' );
			updateSetting( 'notice_position', 'bottom-right' );
		} else {
			setNoticePosition( '' );
			updateSetting( 'notice_position', '' );
		}
	};

	const handlePositionChange = ( value ) => {
		setNoticePosition( value );
		updateSetting( 'notice_position', value );
	};

	const handleBannerWidthChange = ( value ) => {
		setBannerWidth( value );
		updateSetting( 'banner_width', value );
	};

	const handlePaletteChange = ( paletteId ) => {
		setSelectedPalette( paletteId );
		updateSetting( 'color_palette', paletteId );
	};

	const handleAnimationChange = ( value ) => {
		setBannerAnimation( value );
		updateSetting( 'banner_animation', value );
	};

	const handleOpenMediaUploader = ( event ) => {
		event.preventDefault();

		if ( typeof wp !== 'undefined' && wp.media ) {
			const mediaUploader = wp.media( {
				title: __( 'Select Logo', 'surecookie' ),
				button: {
					text: __( 'Use this logo', 'surecookie' ),
				},
				multiple: false,
				library: {
					type: 'image',
				},
			} );

			mediaUploader.on( 'select', () => {
				const attachment = mediaUploader
					.state()
					.get( 'selection' )
					.first()
					.toJSON();
				updateSetting( 'banner_logo', attachment.url );
			} );

			mediaUploader.open();
		}
	};

	return (
		<PageContentWrapper
			pageTitle={ __( 'Banner Layout', 'surecookie' ) }
			pageDescription={ __(
				'Configure how and where your cookie banner appears on your website',
				'surecookie'
			) }
		>
			{ isLoading ? (
				<BannerLayoutSkeleton />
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
					<div className="space-y-1.5">
						<div className='[&_input]:!px-3.5 [&_input]:!py-2.5 [&_input]:!pr-10"'>
							<Input
								type="file"
								id="banner-logo"
								size="md"
								accept="image/*"
								placeholder={ __(
									'Upload Logo',
									'surecookie'
								) }
								label={ __( 'Logo', 'surecookie' ) }
								readOnly
								value=""
								onClick={ handleOpenMediaUploader }
							/>
						</div>
						<MediaPreview
							className="!mt-2"
							imageUrl={ getCurrentValue( 'banner_logo' ) }
							onRemove={ () =>
								updateSetting( 'banner_logo', '' )
							}
						/>
					</div>
					<div>
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							className="inline-block mb-3"
						>
							{ __( 'Banner Type', 'surecookie' ) }
						</Text>

						<RadioButton.Group
							className="grid-cols-[repeat(2,max-content)] [&>label]:w-fit [&>label]:min-w-0"
							onChange={ handleNoticeTypeChange }
							value={ noticeType }
							size="sm"
							gapClassName="gap-3"
						>
							<RadioButton.Button
								label={ {
									heading: __(
										'Floating Banner',
										'surecookie'
									),
								} }
								value="box"
								borderOn
							/>
							<RadioButton.Button
								label={ {
									heading: __(
										'Full-width Banner',
										'surecookie'
									),
								} }
								value="banner"
								borderOn
							/>
						</RadioButton.Group>
					</div>
					{ noticeType === 'box' && (
						<div>
							<Text
								as="label"
								size={ 14 }
								weight={ 500 }
								color="primary"
								className="inline-block mb-3"
								htmlFor="banner-width"
							>
								{ __( 'Banner Width', 'surecookie' ) }
							</Text>
							<div className="flex items-center gap-2">
								<Input
									size="md"
									id="banner-width"
									type="number"
									value={ bannerWidth }
									onChange={ handleBannerWidthChange }
									min="300"
									max="800"
									className="w-36"
									suffix={
										<Text
											as="span"
											size={ 14 }
											color="help"
										>
											{ __( 'px', 'surecookie' ) }
										</Text>
									}
								/>
							</div>
						</div>
					) }
					<div>
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							className="inline-block mb-3"
						>
							{ __( 'Position', 'surecookie' ) }
						</Text>

						{ noticeType === 'box' && (
							<RadioButton.Group
								className="grid-cols-[repeat(4,max-content)] [&>label]:w-fit [&>label]:min-w-0"
								gapClassName="gap-3"
								onChange={ handlePositionChange }
								value={ noticePosition }
								size="sm"
							>
								<RadioButton.Button
									label={ {
										heading: __(
											'Bottom Left',
											'surecookie'
										),
									} }
									value="bottom-left"
									borderOn
								/>
								<RadioButton.Button
									label={ {
										heading: __(
											'Bottom Center',
											'surecookie'
										),
									} }
									value="bottom-center"
									borderOn
								/>
								<RadioButton.Button
									label={ {
										heading: __(
											'Bottom Right',
											'surecookie'
										),
									} }
									value="bottom-right"
									borderOn
								/>
								<RadioButton.Button
									label={ {
										heading: __( 'Middle', 'surecookie' ),
									} }
									value="middle"
									borderOn
								/>
							</RadioButton.Group>
						) }

						{ noticeType === 'banner' && (
							<RadioButton.Group
								className="grid-cols-[repeat(2,max-content)] [&>label]:w-fit [&>label]:min-w-0"
								gapClassName="gap-3"
								onChange={ handlePositionChange }
								value={ noticePosition }
								size="sm"
							>
								<RadioButton.Button
									label={ {
										heading: __( 'Top', 'surecookie' ),
									} }
									value="top"
									borderOn
								/>
								<RadioButton.Button
									label={ {
										heading: __( 'Bottom', 'surecookie' ),
									} }
									value="bottom"
									borderOn
								/>
							</RadioButton.Group>
						) }
					</div>

					{ /* Animation Settings */ }
					<div>
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							className="inline-block mb-3"
						>
							{ __( 'Banner Animation', 'surecookie' ) }
						</Text>
						<RadioButton.Group
							className="grid-cols-[repeat(2,max-content)] [&>label]:w-fit [&>label]:min-w-0"
							gapClassName="gap-3"
							onChange={ handleAnimationChange }
							value={ bannerAnimation }
							size="sm"
						>
							<RadioButton.Button
								label={ {
									heading: __( 'Fade', 'surecookie' ),
								} }
								value="fade"
								borderOn
							/>
							<RadioButton.Button
								label={ {
									heading: __( 'Slide', 'surecookie' ),
								} }
								value="slide"
								borderOn
							/>
						</RadioButton.Group>
					</div>

					<div>
						<Text
							as="label"
							size={ 14 }
							weight={ 500 }
							color="primary"
							className="inline-block mb-1"
						>
							{ createInterpolateElement(
								__(
									'Color Palette: <span></span>',
									'surecookie'
								),
								{
									span: (
										<Text
											as="span"
											size={ 14 }
											weight={ 400 }
											color="help"
										>
											{ selectedPalette ===
											COLOR_PALETTES[ 0 ]?.id
												? __( 'Default', 'surecookie' )
												: COLOR_PALETTES.find(
													( item ) =>
														item.id ===
															selectedPalette
												  )?.name ||
												  __(
												  	'Default',
												  	'surecookie'
												  ) }
										</Text>
									),
								}
							) }
						</Text>
						<div className="flex gap-3 mt-3 flex-wrap">
							{ COLOR_PALETTES.map( ( palette ) => (
								<button
									key={ palette.id }
									onClick={ () =>
										handlePaletteChange( palette.id )
									}
									className={ cn(
										'relative rounded-lg p-2.5 flex gap-1 transition-all border hover:scale-105 border-border-subtle',
										palette.bgColor
											? 'bg-gray-800'
											: 'bg-white',
										selectedPalette === palette.id &&
											'ring-2 ring-offset-2 ring-brand-primary-600'
									) }
									style={
										palette.bgColor && {
											backgroundColor: palette.bgColor,
										}
									}
									title={ palette.name }
								>
									{ [
										palette.acceptButton,
										palette.declineButton,
									].map( ( color, idx ) => (
										<div
											key={ idx }
											className="w-3.5 h-3.5 rounded-full flex items-center justify-center relative"
											style={ { backgroundColor: color } }
										/>
									) ) }
								</button>
							) ) }
						</div>
					</div>
					<ButtonOrder />
					<ActionCard />
				</>
			) }
		</PageContentWrapper>
	);
};

export default BannerLayout;
