'use client';
import DashboardCard from '@/components/dashboard/DashboardCard';
import MainLayout from '@/layout/MainLayout';

const Dashboard = () => {
	return (
		<MainLayout>
			<h2 className='text-4xl font-bold leading-7 text-gray-900'>Dashboard</h2>
			<p className='mt-2 mb-5 flex items-center text-sm text-gray-500'>
				Select any of the services below to begin processing.
			</p>
			<div className='row'>
				<div className='col-md-4'>
					<DashboardCard
						href='issue-policy'
						title='Issue Policy'
						iconClass='fa-clipboard-list'
					/>
				</div>
				<div className='col-md-4'>
					<DashboardCard
						href='policies'
						title='Search Bookings'
						iconClass='fa-magnifying-glass'
					/>
				</div>
			</div>
		</MainLayout>
	);
};

export default Dashboard;
