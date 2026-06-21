'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import CustomButton from '@/components/@general/CustomButton';
import Loader from '@/components/@general/Loader';
import WholesalersTable from '@/components/tables/WholesalersTable';
import CVNAdminLayout from '@/layout/CVNAdminLayout';
import { getAllWholeSellers } from '@/redux/actions/wholeseller.actions';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const Users = () => {
	const dispatch = useDispatch();
	const router = useRouter();

	const allUsers = useSelector(
		(state) => state.wholesellerReducer.wholesellers?.wholeSalerAdmins
	);
	useEffect(() => {
		dispatch(getAllWholeSellers());
	}, []);

	return (
		<CVNAdminLayout>
			<Breadcrumb
				links={[
					{ title: 'Dashboard', href: '/admin/dashboard' },
					{ title: 'Wholesaler', href: '/admin/wholesaler' },
				]}
			/>
			<Loader renderChildren={allUsers}>
				<div className='row d-flex justify-content-between mb-5'>
					<div className='col-sm-4'>
						<h2 className='text-4xl font-bold leading-7 text-gray-900'>
							Wholesalers ({allUsers?.length})
						</h2>
						<p className='mt-2 flex items-center text-sm text-gray-500'>
							Below are all the wholesalers list.
						</p>
					</div>
					<div className='col-sm-3'>
						<CustomButton
							type='secondary-thin'
							label='Wholesaler'
							iconClass='fa-plus'
							onClick={() => router.push('/admin/wholesaler/create')}
						/>
					</div>
				</div>
				<WholesalersTable users={allUsers} />
			</Loader>
		</CVNAdminLayout>
	);
};

export default Users;
