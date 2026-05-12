import { MousePointer2 } from 'lucide-react';
import { __ } from '@wordpress/i18n';
import { Container, Text, PieChart } from '@bsf/force-ui';

const LogsPieChart = ( { data, total } ) => {
	return (
		<>
			{ total > 0 ? (
				<Container align="center" className="gap-4 h-full">
					{ /* Pie Chart */ }
					<div className="w-auto h-auto [&>div]:!w-28 [&>div]:!h-28">
						<PieChart
							chartWidth={ 180 }
							data={ data }
							dataKey="count"
							label
							labelName={ __( 'Consents', 'surecookie' ) }
							labelValue={ total }
							showTooltip
							tooltipIndicator="dot"
							type="donut"
						/>
					</div>

					{ /* Legend */ }
					<Container
						direction="column"
						className="gap-2 justify-center flex-1"
					>
						{ data.map( ( item ) => (
							<Container
								key={ item.name }
								align="center"
								className="gap-2"
							>
								<span
									className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
									style={ {
										backgroundColor: item.fill,
									} }
								/>
								<Text
									color="help"
									size={ 14 }
									weight={ 500 }
									className="flex-1"
								>
									{ item.name }
								</Text>
								<Text
									color="label"
									size={ 14 }
									weight={ 500 }
									className="ml-auto"
								>
									{ item.count?.toString() }
								</Text>
							</Container>
						) ) }
					</Container>
				</Container>
			) : (
				<div className="flex flex-col items-center justify-center px-2 pb-2 h-full text-center">
					<div className="mb-3 p-2 bg-background-secondary rounded-full">
						<MousePointer2 className="w-6 h-6 text-icon-secondary" />
					</div>
					<Text
						weight={ 600 }
						size={ 14 }
						color="primary"
						className="mb-1"
					>
						{ __( 'No Consents Yet', 'surecookie' ) }
					</Text>
					<Text color="tertiary" size={ 14 } className="mx-auto">
						{ __(
							'Data will appear here once visitors interact with the cookie banner.',
							'surecookie'
						) }
					</Text>
				</div>
			) }
		</>
	);
};

export default LogsPieChart;
