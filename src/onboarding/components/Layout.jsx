import Topbar from './Topbar';

const Layout = ( { children, currentStep, renderNotice } ) => {
	return (
		<main className="min-h-screen bg-background-secondary">
			<Topbar currentStep={ currentStep } />
			{ renderNotice && (
				<div className="max-w-[42rem] mx-auto mt-8 -mb-4">
					{ typeof renderNotice === 'function'
						? renderNotice()
						: renderNotice }
				</div>
			) }
			<div className="w-full flex justify-center pt-8 pb-16 px-4">
				<div className="w-full max-w-[42rem] p-6 rounded-2xl shadow-soft-shadow border border-border-subtle bg-background-primary">
					{ children }
				</div>
			</div>
		</main>
	);
};

export default Layout;
