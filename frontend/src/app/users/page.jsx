'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import CustomButton from '@/components/@general/CustomButton';
import Loader from '@/components/@general/Loader';
import UsersTable from '@/components/tables/UsersTable';
import MainLayout from '@/layout/MainLayout';
import { getAllUsers } from '@/redux/actions/user.actions';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const Users = () => {
	const dispatch = useDispatch();
	const router = useRouter();

	const allUsers = useSelector((state) => state.userReducer.allUsers);

	useEffect(() => {
		dispatch(getAllUsers());
	}, []);

	return (
		<MainLayout>
			<Breadcrumb
				links={[
					{ title: 'Dashboard', href: '/dashboard' },
					{ title: 'Users', href: '/users' },
				]}
			/>
			<Loader renderChildren={allUsers}>
				<div className='row d-flex justify-content-between mb-5'>
					<div className='col-sm-4'>
						<h2 className='text-4xl font-bold leading-7 text-gray-900'>
							Users ({allUsers?.length})
						</h2>
						<p className='mt-2 flex items-center text-sm text-gray-500'>
							Below are all the users of your travel agency.
						</p>
					</div>
					<div className='col-sm-2'>
						<CustomButton
							type='secondary-thin'
							label='New User'
							iconClass='fa-plus'
							onClick={() => router.push('/users/create')}
						/>
					</div>
				</div>
				<UsersTable users={allUsers} />
			</Loader>
		</MainLayout>
	);
};

export default Users;
