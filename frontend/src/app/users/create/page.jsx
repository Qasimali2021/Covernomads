'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import CustomButton from '@/components/@general/CustomButton';
import CustomDateInput from '@/components/@general/CustomDateInput';
import Input from '@/components/@general/Input';
import Loader from '@/components/@general/Loader';
import UsersTable from '@/components/tables/UsersTable';
import MainLayout from '@/layout/MainLayout';
import { userCredentialsModal } from '@/redux/actions/modal.actions';
import { getAllUsers } from '@/redux/actions/user.actions';
import networkRequest from '@/utilities/networkRequest';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const CreateUser = () => {
	const dispatch = useDispatch();
	const router = useRouter();

	const [formState, setFormState] = useState({
		firstName: '',
		lastName: '',
		email: '',
		landlineNumber: '',
		phoneNumber: '',
		location: '',
		dob: '2000-01-01',
		permission: 'SUPER',
		incentivePercentage: '0',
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
			formState?.dob == '' ||
			formState.permission == '' ||
			age > 100 ||
			age < 0 ||
			formState?.email == '' ||
			!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState?.email)
		)
			return false;
		return true;
	};

	const onSave = async () => {
		const { user } = await networkRequest({
			method: 'POST',
			url: 'users',
			body: {
				firstName: formState?.firstName,
				lastName: formState?.lastName,
				email: formState?.email,
				permission: formState.permission,
				dob: formState?.dob,
				incentivePercentage: formState.incentivePercentage,
				...(formState.landlineNumber != '' && {
					landlineNumber: formState.landlineNumber,
				}),
				...(formState.phoneNumber != '' && {
					phoneNumber: formState.phoneNumber,
				}),
				...(formState.location != '' && {
					location: formState.location,
				}),
			},
			loadingStateSetter: setLoading,
			successMessage: 'User created.',
		});
		if (user) {
			dispatch(userCredentialsModal({ isOpen: true, user: user }));
			router.push('/users');
		}
	};

	return (
		<MainLayout>
			<Breadcrumb
				links={[
					{ title: 'Dashboard', href: '/dashboard' },
					{ title: 'Users', href: '/users' },
					{ title: 'Create User', href: '/users/create' },
				]}
			/>
			<h2 className='text-4xl font-bold leading-7 text-gray-900'>
				Create User
			</h2>
			<div className='flex justify-between'></div>
			<p className='mt-2 mb-5 flex items-center text-sm text-gray-500'>
				Create a new user for your travel agency.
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
					<CustomDateInput
						label='Date of Birth'
						sublabel='DD/MM/YYYY'
						min={moment().subtract(100, 'years').format('YYYY-MM-DD')}
						max={moment().format('YYYY-MM-DD')}
						value={formState?.dob}
						onChange={(e) =>
							changeHandler({
								target: { name: 'dob', value: e },
							})
						}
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
						name='landlineNumber'
						type='text'
						label='Landline Number'
						placeholder='021-2809812'
						value={formState?.landlineNumber}
						onChange={changeHandler}
						regex='^[\d+-]+$'
					/>
				</div>
				<div className='col-md-6'>
					<Input
						name='phoneNumber'
						type='text'
						label='Mobile Number'
						placeholder='+92 21098301'
						value={formState?.phoneNumber}
						onChange={changeHandler}
						regex='^[\d+-]+$'
					/>
				</div>
				<div className='col-md-6'>
					<Input
						name='location'
						type='text'
						label='Branch/Location'
						placeholder='Sharjah'
						onChange={changeHandler}
					/>
				</div>
				<div className='col-md-6'>
					<Input
						name='permission'
						type='select'
						label='System Role'
						options={[
							{ label: 'Agent Super User', value: 'SUPER' },
							{ label: 'Agent Standard User', value: 'STANDARD' },
						]}
						placeholder='Select a system role'
						value={formState.permission}
						onChange={changeHandler}
						required
					/>
				</div>
			</div>
			<div className='row d-flex justify-content-between align-items-center '>
				<div className='col-md-6'>
					<Input
						name='incentivePercentage'
						type='select'
						label='Staff Incentive'
						options={[
							// { label: 'Yes', value: '2.5' },
							{ label: 'No', value: '0' },
						]}
						placeholder='Select a staff incentive'
						value={formState?.incentivePercentage}
						onChange={changeHandler}
						disabled
					/>
				</div>
				<div className='col-md-4'>
					<CustomButton
						label='Save'
						onClick={onSave}
						loading={loading}
						disabled={!isFormValid()}
					/>
				</div>
			</div>
		</MainLayout>
	);
};

export default CreateUser;
