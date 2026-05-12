module.exports = function ( grunt ) {
	// Project configuration.
	grunt.initConfig( {
		pkg: grunt.file.readJSON( 'package.json' ),

		copy: {
			main: {
				options: {
					mode: true,
				},
				src: [
					'**',
					'!.git/**',
					'!.gitignore',
					'!.gitattributes',
					'!*.sh',
					'!*.xml',
					'!potfile.sh',
					'!*.zip',
					'!eslintrc.json',
					'!README.md',
					'!Gruntfile.js',
					'!package.json',
					'!package-lock.json',
					'!composer.json',
					'!composer.lock',
					'!phpcs.xml',
					'!phpcs.xml.dist',
					'!phpunit.xml.dist',
					'!node_modules/**',
					'!vendor/**',
					'!tests/**',
					'!scripts/**',
					'!config/**',
					'!tests/**',
					'!bin/**',
					'!artifact/**',
					'!docs/**',
					'!src/**',
					'!CLAUDE.md',
					'!CONTRIBUTING.md',
					'!jsconfig.json',
					'!phpinsights.php',
					'!phpstan-baseline.neon',
					'!phpstan.neon',
					'!SECURITY.md',
					'!ARCHITECTURE.md',
					'!tailwind.config.js',
					'!webpack.config.js',
					'!Workflow.md',
					'!postcss.config.js',
				],
				dest: 'surecookie/',
			},
		},
		compress: {
			main: {
				options: {
					archive: 'surecookie-<%= pkg.version %>.zip',
					mode: 'zip',
				},
				files: [
					{
						src: [ './surecookie/**' ],
					},
				],
			},
		},
		clean: {
			main: [ 'surecookie' ],
			zip: [ '*.zip' ],
		},

		rtlcss: {
			options: {
				config: {
					preserveComments: true,
					greedy: true,
				},
				map: false,
			},
			build: {
				files: [
					{
						expand: true,
						cwd: 'build/',
						src: [ '*.css', '!*.min.css', '!*-rtl.css' ],
						dest: 'build/',
						ext: '-rtl.css',
					},
				],
			},
			assets: {
				files: [
					{
						expand: true,
						cwd: 'assets/css/',
						src: [ '*.css', '!*.min.css', '!*-rtl.css' ],
						dest: 'assets/css/',
						ext: '-rtl.css',
					},
				],
			},
		},

		// wp_readme_to_markdown Configuration.
		wp_readme_to_markdown: {
			your_target: {
				files: {
					'README.md': 'readme.txt',
				},
			},
		},

		cssmin: {
			target: {
				files: [
					{
						expand: true,
						cwd: 'build/',
						src: [ '*.css', '!*.min.css' ],
						dest: 'build/',
						ext: '.min.css',
					},
				],
			},
		},

		uglify: {
			options: {
				mangle: false,
				compress: {
					drop_console: false,
				},
			},
			target: {
				files: [
					{
						expand: true,
						cwd: 'build/',
						src: [ '*.js', '!*.min.js' ],
						dest: 'build/',
						ext: '.min.js',
					},
				],
			},
		},

		bumpup: {
			options: {
				updateProps: {
					pkg: 'package.json',
				},
			},
			file: 'package.json',
		},

		replace: {
			plugin_main: {
				src: [ 'surecookie.php' ],
				overwrite: true,
				replacements: [
					{
						from: /Version: \bv?(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[\da-zA-Z-]+(?:\.[\da-zA-Z-]+)*)?(?:\+[\da-zA-Z-]+(?:\.[\da-zA-Z-]+)*)?\b/g,
						to: 'Version: <%= pkg.version %>',
					},
				],
			},
			stable_tag: {
				src: [ 'readme.txt' ],
				overwrite: true,
				replacements: [
					{
						from: /Stable tag:\ .*/g,
						to: 'Stable tag: <%= pkg.version %>',
					},
				],
			},
			plugin_const: {
				src: [ 'surecookie.php' ],
				overwrite: true,
				replacements: [
					{
						from: /SURECOOKIE_VERSION', '.*?'/g,
						to: "SURECOOKIE_VERSION', '<%= pkg.version %>'",
					},
				],
			},
			plugin_function_comment: {
				src: [
					'*.php',
					'**/*.php',
					'!node_modules/**',
					'!tests/**',
					'!php-tests/**',
					'!bin/**',
					'!build/**',
					'!admin/bsf-core/**',
				],
				overwrite: true,
				replacements: [
					{
						from: 'x.x.x',
						to: '<%=pkg.version %>',
					},
					{
						from: 'X.X.X',
						to: '<%=pkg.version %>',
					},
				],
			},
		},
	} );

	/* Load Tasks */
	grunt.loadNpmTasks( 'grunt-contrib-copy' );
	grunt.loadNpmTasks( 'grunt-contrib-compress' );
	grunt.loadNpmTasks( 'grunt-contrib-clean' );
	grunt.loadNpmTasks( 'grunt-rtlcss' );
	grunt.loadNpmTasks( 'grunt-contrib-cssmin' );
	grunt.loadNpmTasks( 'grunt-contrib-uglify' );
	grunt.loadNpmTasks( 'grunt-wp-readme-to-markdown' );
	grunt.loadNpmTasks( 'grunt-bumpup' );
	grunt.loadNpmTasks( 'grunt-text-replace' );

	/* Register Tasks */
	grunt.registerTask( 'release', [
		'clean:zip',
		'minify',
		'copy',
		'compress',
		'clean:main',
	] );
	grunt.registerTask( 'release-no-clean', [ 'minify', 'copy', 'compress' ] );

	/* Register task started */
	grunt.registerTask( 'readme', [ 'wp_readme_to_markdown' ] );
	grunt.registerTask( 'default', [ 'minify' ] );
	grunt.registerTask( 'rtl', [ 'rtlcss' ] );
	grunt.registerTask( 'minify:css', [ 'cssmin' ] );
	grunt.registerTask( 'minify:js', [ 'uglify' ] );
	grunt.registerTask( 'minify', [ 'rtlcss', 'cssmin', 'uglify' ] );

	/* Bump Version - `grunt version-bump --ver=<version-number>` */
	grunt.registerTask( 'version-bump', function () {
		let newVersion = grunt.option( 'ver' );

		if ( newVersion ) {
			newVersion = newVersion ? newVersion : 'patch';

			grunt.task.run( 'bumpup:' + newVersion );
			grunt.task.run( 'replace' );
		}
	} );
};
