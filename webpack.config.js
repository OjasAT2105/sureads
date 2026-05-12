const path = require( 'path' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

const isProduction = process.env.NODE_ENV === 'production';
const mode = isProduction ? 'production' : 'development';

module.exports = {
	...defaultConfig,
	mode,
	entry: {
		admin: './src/admin/index.js',
		public: './src/public/index.js',
		onboarding: './src/onboarding/index.js',
	},
	output: {
		path: path.resolve( __dirname, 'build' ),
		filename: '[name].js',
		clean: true,
	},
	optimization: {
		...defaultConfig.optimization,
		concatenateModules: isProduction && ! process.env.WP_BUNDLE_ANALYZER,
	},
	module: {
		...defaultConfig.module,
	},
	externals: {
		react: 'React',
		'react-dom': 'ReactDOM',
		lodash: 'lodash',
		jquery: 'jQuery',
		'@wordpress/i18n': 'wp.i18n',
		'@wordpress/element': 'wp.element',
		'@wordpress/components': 'wp.components',
		'@wordpress/data': 'wp.data',
		'@wordpress/hooks': 'wp.hooks',
		'@wordpress/url': 'wp.url',
		'@wordpress/api-fetch': 'wp.apiFetch',
	},
	plugins: [ ...defaultConfig.plugins ],
	resolve: {
		alias: {
			'@': path.resolve( __dirname, 'src' ),
		},
		extensions: [ '.js', '.jsx' ],
	},
};
