import CookieSettings from '../CookieSettings';
import { PageHeader } from '../../shared/components';

const General = () => {
	return (
		<div>
			<PageHeader
				title="General Settings"
				description="Manage cookie settings and custom cookies for your website"
			/>

			<CookieSettings />
		</div>
	);
};

export default General;
