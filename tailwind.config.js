const withTW = require( '@bsf/force-ui/withTW' );

module.exports = withTW( {
	content: [ './src/**/*.{js,jsx}' ],
	theme: {
		extend: {
			colors: {
				'table-background-secondary': '#F9FAFB',
				// SureCookie brand color overrides (replacing force-ui default #2563EB)
				'brand-primary-600': '#377A00',
				'brand-hover-700': '#2F6A00',
				'brand-500': '#4A9E12',
				'background-brand': '#377A00',
				'button-primary': '#377A00',
				'button-primary-hover': '#2F6A00',
				'border-interactive': '#377A00',
				'field-dropzone-color': '#377A00',
				focus: '#377A00',
				'focus-border': '#A3D977',
				'toggle-on': '#377A00',
				'toggle-on-hover': '#4A9E12',
				'toggle-on-border': '#6BBF2D',
				'misc-loader-color': '#377A00',
				'misc-highlight': '#A3D977',
			},
			fontSize: {
				xxs: '0.6875rem', // 11px
			},
			lineHeight: {
				2.6: '0.6875rem', // 11px
			},
			boxShadow: {
				'content-wrapper':
					'0px 1px 1px 0px #0000000F, 0px 1px 2px 0px #0000001A',
			},
			spacing: {
				8.5: '2.25rem', // 2.25rem = 36px
			},
		},
	},
	safelist: [ '!shadow-none' ],
	plugins: [],
	corePlugins: {
		preflight: true, // Enable preflight to ensure proper base styles
	},
} );
