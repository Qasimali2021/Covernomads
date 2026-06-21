'use client';
import CustomButton from '@/components/@general/CustomButton';
import Input from '@/components/@general/Input';
import CVNAdminLayout from '@/layout/CVNAdminLayout';
import WholeSellerLayout from '@/layout/WholeSellerLayout';
import UpdatePasswordModal from '@/modals/UpdatePasswordModal';
import { getCurrentCvnAdmin } from '@/redux/actions/cvnadmin.actions';
import { getCurrentWholeSeller } from '@/redux/actions/wholeseller.actions';
import networkRequest from '@/utilities/networkRequest';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';

const UpdateWholeSeller = () => {
	const [updatePasswordModal, setUpdatePasswordModal] = useState(false);
	const [loading, setLoading] = useState(false);
	const dispatch = useDispatch();

	const currentUser = useSelector((state) => state.adminReducer.currentUser);

	const [formState, setFormState] = useState({
		name: currentUser?.firstName + ' ' + currentUser?.lastName,
		email: currentUser?.email,
		firstName: currentUser?.firstName,
		lastName: currentUser?.lastName,
	});
	// const getSingleWholeSeller = async () => {
	// 	const { wholeseller } = await networkRequest({
	// 		method: 'GET',
	// 		url: `wholesellers/single-wholeseller?wholesellerId=${currentUser?.wholesellerId}`,
	// 	});
	// 	setWholeseller(wholeseller);
	// };
	// console.log('wholeseller', wholeseller);
	const isFormValid = () => {
		if (
			formState?.name == '' ||
			formState?.firstName == '' ||
			formState?.lastName == '' ||
			formState?.email == ''
		)
			return false;
		return true;
	};

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFormState({ ...formState, [name]: value });
	};

	const onSave = async () => {
		const { user } = await networkRequest({
			method: 'POST',
			url: 'cvn-admins/update-profile',
			body: {
				firstName: formState?.firstName,
				lastName: formState?.lastName,
				email: formState?.email,
			},
			loadingStateSetter: setLoading,
			successMessage: 'Profile Updated.',
		});

		dispatch(getCurrentCvnAdmin());
	};

	return (
		<CVNAdminLayout>
			<div className='flex justify-between items-center'>
				<h2 className='text-4xl font-bold leading-7 text-gray-900'>
					{currentUser?.username}
				</h2>
				{/* <div className='col-md-2'>
					<CustomButton
						type='secondary-thin'
						label='Update Password'
						iconClass='fa-lock'
						onClick={() => setUpdatePasswordModal(true)}
					/>
				</div> */}
			</div>

			<div className='flex justify-between'></div>
			<p className='mt-2 mb-5 flex items-center text-sm text-gray-500'>
				View details of your profile. To update any details please contact your
				admin.
			</p>
			<div className='row'>
				<div className='col-md-6'>
					<Input
						name='name'
						label='Admin Name'
						value={formState?.name}
						onChange={changeHandler}
						allowNumbers={false}
						regex='^[A-Za-z]+ ?[A-Za-z]*$'
						disabled
					/>
				</div>

				<div className='col-md-6'>
					<Input
						name='firstName'
						label='First Name'
						value={formState?.firstName}
						onChange={changeHandler}
						allowNumbers={false}
						regex='^[A-Za-z]+ ?[A-Za-z]*$'
						required
					/>
				</div>
				<div className='col-md-6'>
					<Input
						name='lastName'
						label='Last Name'
						value={formState?.lastName}
						onChange={changeHandler}
						allowNumbers={false}
						regex='^[A-Za-z]+ ?[A-Za-z]*$'
						required
					/>
				</div>

				<div className='col-md-6'>
					<Input
						name='email'
						label='Email address'
						placeholder='johndoe@gmail.com'
						value={formState?.email}
						onChange={changeHandler}
					/>
				</div>
				<div className='col-md-4 pt-[26px]'>
					<CustomButton
						label='Save'
						onClick={onSave}
						loading={loading}
						disabled={!isFormValid()}
					/>
				</div>
				{updatePasswordModal && (
					<UpdatePasswordModal
						isOpen={true}
						modalCloseHandler={() => setUpdatePasswordModal(false)}
						wholesellerAdminId={currentUser?.wholesellerAdminId}
					/>
				)}
			</div>
		</CVNAdminLayout>
	);
};

export default UpdateWholeSeller;
