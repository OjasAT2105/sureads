import { Container } from '@bsf/force-ui';
import ConsentOverviewCard from './ConsentOverviewCard';
import QuickAccessSection from './QuickAccessSection';
import { ProductPromotion } from '@/admin/components';
import RecentConsentLogsSummary from './RecentConsentLogsSummary';
import DashboardOnboarding from './DashboardOnboarding';

const Dashboard = () => {
	return (
		<>
			<DashboardOnboarding />
			<Container
				className="h-full pb-8 max-[1920px]:max-w-full mx-auto box-content bg-background-secondary gap-6"
				cols={ 12 }
				containerType="grid"
				gap="2xl"
			>
				<Container.Item className="col-span-12 lg:col-span-8">
					<Container direction="column" className="gap-8 relative">
						{ /* Overview Card */ }
						<ConsentOverviewCard />

						{ /* Recent Consent Logs */ }
						<RecentConsentLogsSummary />
					</Container>
				</Container.Item>

				<Container.Item className="col-span-12 lg:col-span-4 flex flex-col gap-6">
					{ /* Product Promotion */ }
					<ProductPromotion />

					{ /* Quick Access */ }
					<QuickAccessSection />
				</Container.Item>
			</Container>
		</>
	);
};

export default Dashboard;
