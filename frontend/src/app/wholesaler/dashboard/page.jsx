'use client';
import DashboardCard from '@/components/dashboard/DashboardCard';
import WholeSellerLayout from '@/layout/WholeSellerLayout';

const Dashboard = () => {
	return (
		<WholeSellerLayout>
			<h2 className='text-4xl font-bold leading-7 text-gray-900'>
				Wholesaler Dashboard
			</h2>
			<p className='mt-2 mb-5 flex items-center text-sm text-gray-500'>
				Select any of the services below to begin processing.
			</p>
			<div className='row'>
				<div className='col-md-4'>
					<DashboardCard
						href='/wholesaler/agency/create'
						title='Create Agency'
						iconClass='fa-magnifying-glass'
					/>
				</div>
				<div className='col-md-4'>
					<DashboardCard
						href='/wholesaler/issue-policy'
						title='Issue Policy'
						iconClass='fa-clipboard-list'
					/>
				</div>
				<div className='col-md-4'>
					<DashboardCard
						href='/wholesaler/policies'
						title='Search Bookings'
						iconClass='fa-magnifying-glass'
					/>
				</div>
			</div>
		</WholeSellerLayout>
	);
};

export default Dashboard;
