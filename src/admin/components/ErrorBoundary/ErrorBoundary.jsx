import { Component } from '@wordpress/element';

/**
 * Error Boundary Component
 * Catches JavaScript errors in child component tree and displays fallback UI
 */
class ErrorBoundary extends Component {
	constructor( props ) {
		super( props );
		this.state = { hasError: false, error: null, errorInfo: null };
	}

	static getDerivedStateFromError() {
		return { hasError: true };
	}

	componentDidCatch( error, errorInfo ) {
		this.setState( {
			error,
			errorInfo,
		} );
	}

	render() {
		if ( this.state.hasError ) {
			return (
				<div className="p-6 bg-red-50 border border-red-200 rounded-lg">
					<h2 className="text-lg font-medium text-red-800">
						Something went wrong
					</h2>
					<p className="text-red-600 mt-2">
						An error occurred while loading this component. Please
						try refreshing the page.
					</p>
					<button
						className="mt-4 px-4 py-2 bg-button-primary text-white rounded hover:bg-button-primary-hover"
						onClick={ () => {
							this.setState( {
								hasError: false,
								error: null,
								errorInfo: null,
							} );
							window.location.reload();
						} }
					>
						Reload Page
					</button>
					{ process.env.NODE_ENV === 'development' && (
						<details className="mt-4 p-4 bg-red-100 rounded">
							<summary className="text-red-700 font-medium">
								Error Details
							</summary>
							<pre className="mt-2 text-xs text-red-900">
								{ this.state.error &&
									this.state.error.toString() }
							</pre>
						</details>
					) }
				</div>
			);
		}

		return this.props.children;
	}
}

export default ErrorBoundary;
