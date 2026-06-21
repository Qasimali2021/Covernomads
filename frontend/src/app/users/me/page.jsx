'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import CustomButton from '@/components/@general/CustomButton';
import CustomSwitch from '@/components/@general/CustomSwitch';
import Input from '@/components/@general/Input';
import Loader from '@/components/@general/Loader';
import MainLayout from '@/layout/MainLayout';
import { getAllUsers } from '@/redux/actions/user.actions';
import networkRequest from '@/utilities/networkRequest';
import moment from 'moment';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const UpdateUser = () => {
	const dispatch = useDispatch();
	const router = useRouter();

	const currentUser = useSelector((state) => state.userReducer.currentUser);

	return (
		<MainLayout>
			<h2 className='text-4xl font-bold leading-7 text-gray-900'>
				{currentUser?.username}
			</h2>
			<div className='flex justify-between'></div>
			<p className='mt-2 mb-5 flex items-center text-sm text-gray-500'>
				View details of your profile. To update any details please contact your
				admin.
			</p>
			<div className='row'>
				<div className='col-md-6'>
					<Input
						label='First Name'
						value={currentUser?.firstName}
						disabled
					/>
				</div>
				<div className='col-md-6'>
					<Input
						label='Last Name'
						value={currentUser?.lastName}
						disabled
					/>
				</div>
				<div className='col-md-6'>
					<Input
						type='date'
						label='Date of Birth'
						value={moment(currentUser?.dob).format('YYYY-MM-DD')}
						disabled
					/>
				</div>
				<div className='col-md-6'>
					<Input
						label='Email address'
						value={currentUser?.email}
						disabled
					/>
				</div>
				<div className='col-md-6'>
					<Input
						label='Landline Number'
						value={currentUser?.landlineNumber}
						disabled
					/>
				</div>
				<div className='col-md-6'>
					<Input
						label='Mobile Number'
						value={currentUser?.phoneNumber}
						disabled
					/>
				</div>
				<div className='col-md-6'>
					<Input
						label='Branch/Location'
						value={currentUser?.location}
						disabled
					/>
				</div>
				<div className='col-md-6'>
					<Input
						label='System Role'
						value={currentUser?.permission}
						disabled
					/>
				</div>
			</div>
		</MainLayout>
	);
};

export default UpdateUser;
