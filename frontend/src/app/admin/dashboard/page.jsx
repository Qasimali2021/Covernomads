'use client';
import DashboardCard from '@/components/dashboard/DashboardCard';
import CVNAdminLayout from '@/layout/CVNAdminLayout';

const Dashboard = () => {
	return (
		<CVNAdminLayout>
			<h2 className='text-4xl font-bold leading-7 text-gray-900'>
				CVN Dashboard
			</h2>
			<p className='mt-2 mb-5 flex items-center text-sm text-gray-500'>
				Select any of the services below to begin processing.
			</p>
			<div className='row'>
				<div className='col-md-4'>
					<DashboardCard
						href='/admin/wholesaler/create'
						title='Create Wholeseller'
						iconClass='fa-clipboard-list'
					/>
				</div>
				<div className='col-md-4'>
					<DashboardCard
						href='/admin/agency/create'
						title='Create Agency'
						iconClass='fa-magnifying-glass'
					/>
				</div>
				<div className='col-md-4'>
					<DashboardCard
						href='/admin/issue-policy'
						title='Issue Policy'
						iconClass='fa-clipboard-list'
					/>
				</div>
			</div>
		</CVNAdminLayout>
	);
};

export default Dashboard;
