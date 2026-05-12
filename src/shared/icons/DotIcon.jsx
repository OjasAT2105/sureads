/**
 * DotIcon component.
 *
 * @param {import('react').SVGProps<SVGSVGElement>} props Component props.
 * @return {JSX.Element} Component.
 */
const DotIcon = ( props ) => {
	return (
		<svg
			width="20"
			height="20"
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{ ...props }
		>
			<path
				d="M13.1667 10C13.1667 11.7489 11.7489 13.1667 10 13.1667C8.25113 13.1667 6.83337 11.7489 6.83337 10C6.83337 8.25113 8.25113 6.83337 10 6.83337C11.7489 6.83337 13.1667 8.25113 13.1667 10Z"
				fill="currentColor"
			/>
		</svg>
	);
};

export default DotIcon;
