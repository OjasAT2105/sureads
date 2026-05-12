const postcss = require( 'postcss' );

const prefixExclusionList = [
	'body',
	'html',
	':root',
	':host',
	'#wp',
	'.wp',
	'#surecookie',
	'.surecookie',
	'.cookie',
];

const scopeCss = postcss.plugin( 'postcss-scopeCss', ( options ) => {
	const prefix = options || '.surecookie';

	return ( root ) => {
		root.walkRules( ( rule ) => {
			// Skip @keyframes and other at-rules
			if (
				rule.parent &&
				rule.parent.type === 'atrule' &&
				rule.parent.name === 'keyframes'
			) {
				return;
			}

			rule.selectors = rule.selectors.map( ( selector ) => {
				if (
					prefixExclusionList.some( ( item ) =>
						selector.startsWith( item )
					)
				) {
					return selector;
				}
				// Skip if already prefixed
				if ( selector.startsWith( prefix ) ) {
					return selector;
				}

				// Handle :root and html selectors specially
				if ( selector === ':root' || selector === 'html' ) {
					return `${ prefix } ${ selector }`;
				}

				// For other selectors, prefix them
				return `${ prefix } ${ selector }`;
			} );
		} );
	};
} );

module.exports = {
	plugins: [
		require( 'tailwindcss' ),
		require( 'autoprefixer' ),
		scopeCss( '.surecookie-styles' ),
	],
};
