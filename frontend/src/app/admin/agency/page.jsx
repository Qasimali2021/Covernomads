'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import CustomButton from '@/components/@general/CustomButton';
import Loader from '@/components/@general/Loader';
import AgenciesTable from '@/components/tables/AgenciesTable';
import CVNAdminLayout from '@/layout/CVNAdminLayout';
import WholeSellerLayout from '@/layout/WholeSellerLayout';
import { getAllAgencies } from '@/redux/actions/agency.actions';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const Users = () => {
	const dispatch = useDispatch();
	const router = useRouter();

	const allAgencies = useSelector((state) => state.agencyReducer.allAgencies);
	useEffect(() => {
		dispatch(getAllAgencies());
	}, []);
	return (
		<CVNAdminLayout>
			<Breadcrumb
				links={[
					{ title: 'Dashboard', href: '/admin/dashboard' },
					{ title: 'Agencies', href: '/admin/agency' },
				]}
			/>
			<Loader renderChildren={allAgencies}>
				<div className='row d-flex justify-content-between mb-5'>
					<div className='col-sm-4'>
						<h2 className='text-4xl font-bold leading-7 text-gray-900'>
							Agencies ({allAgencies?.length})
						</h2>
						<p className='mt-2 flex items-center text-sm text-gray-500'>
							Below are all the agencies of travel agencies.
						</p>
					</div>
					<div className='col-sm-3'>
						<CustomButton
							type='secondary-thin'
							label='New Agency'
							iconClass='fa-plus'
							onClick={() => router.push('/admin/agency/create')}
						/>
					</div>
				</div>
				<AgenciesTable users={allAgencies} />
			</Loader>
		</CVNAdminLayout>
	);
};

export default Users;
