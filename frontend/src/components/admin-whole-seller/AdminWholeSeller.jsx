'use client';
import React, { useState } from 'react';
import CustomButton from '@/components/@general/CustomButton';
import Input from '@/components/@general/Input';
import moment from 'moment';
import { IS_ACTIVE } from '@/exports';

const AdminWholeSeller = ({ nextStep, prevStep }) => {
	const [formState, setFormState] = useState({
		firstName: '',
		lastName: '',
		email: '',
		password: '',
		username: '',
		isActive: '',
	});
	const [loading, setLoading] = useState(false);

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFormState({ ...formState, [name]: value });
	};

	const isFormValid = () => {
		const age = moment(moment().format('YYYY-MM-DD')).diff(
			moment(formState?.dob),
			'years'
		);
		if (
			formState?.firstName == '' ||
			formState?.lastName == '' ||
			formState?.email == '' ||
			formState?.password == '' ||
			formState?.username == '' ||
			formState?.isActive == ''
		)
			return false;
		return true;
	};

	const onSave = async () => {
		const { user } = await networkRequest({
			method: 'POST',
			url: 'wholesellers',
			body: {
				name: formState?.name,
				code: formState?.code,
				fixedCommision: formState?.fixedCommision,
			},
			loadingStateSetter: setLoading,
			successMessage: 'Admin Wholeseller created.',
		});
		if (user) {
			dispatch(wholeSellersModal({ isOpen: true, user: user }));
			router.push('/wholesaler');
		}
		nextStep();
	};
	return (
		<>
			<h2 className='text-4xl font-bold leading-7 text-gray-900'>
				Admin Wholesaler
			</h2>
			<div className='flex justify-between'></div>
			<p className='mt-2 mb-5 flex items-center text-sm text-gray-500'>
				Create a new admin whole seller for your travel agency.
			</p>
			<div className='row'>
				<div className='col-md-6'>
					<Input
						name='firstName'
						type='text'
						label='First Name'
						placeholder='John'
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
						type='text'
						label='Last Name'
						placeholder='Doe'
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
						type='text'
						label='Email address'
						placeholder='johndoe@gmail.com'
						value={formState?.email}
						onChange={changeHandler}
						required
					/>
				</div>

				<div className='col-md-6'>
					<Input
						name='password'
						type='password'
						label='Password'
						placeholder='Password'
						value={formState?.password}
						onChange={changeHandler}
						allowNumbers={false}
						regex='^[A-Za-z]+ ?[A-Za-z]*$'
						required
					/>
				</div>
				<div className='col-md-6'>
					<Input
						name='username'
						type='text'
						label='Username'
						placeholder='Doe123'
						value={formState?.username}
						onChange={changeHandler}
						allowNumbers={false}
						regex='^[A-Za-z]+ ?[A-Za-z]*$'
						required
					/>
				</div>

				<div className='col-md-6'>
					<Input
						name='isActive'
						type='select'
						label='Is Active'
						placeholder='Select any status'
						options={IS_ACTIVE}
						value={formState?.isActive}
						onChange={changeHandler}
						allowNumbers={false}
						regex='^[A-Za-z]+ ?[A-Za-z]*$'
						required
					/>
				</div>

				<div className='col-md-4 w-full text-center col-span-6 pt-[26px]'>
					<CustomButton
						label='Save'
						onClick={onSave}
						loading={loading}
						disabled={!isFormValid()}
					/>
				</div>
			</div>
		</>
	);
};

export default AdminWholeSeller;
