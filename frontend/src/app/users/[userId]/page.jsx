'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import CustomButton from '@/components/@general/CustomButton';
import CustomDateInput from '@/components/@general/CustomDateInput';
import CustomSwitch from '@/components/@general/CustomSwitch';
import Input from '@/components/@general/Input';
import Loader from '@/components/@general/Loader';
import MainLayout from '@/layout/MainLayout';
import { getAllUsers } from '@/redux/actions/user.actions';
import networkRequest from '@/utilities/networkRequest';
import moment from 'moment';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const UpdateUser = () => {
	const dispatch = useDispatch();
	const router = useRouter();
	const { userId } = useParams();

	const [formState, setFormState] = useState();
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (userId) getUserDetails();
	}, [userId]);

	const getUserDetails = async () => {
		const { user } = await networkRequest({
			method: 'GET',
			url: `users/${userId}`,
		});
		setFormState({
			...user,
			dob: moment(user?.dob).format('YYYY-MM-DD'),
			lastLogin: user?.latestLoginTimestamp
				? moment(user?.latestLoginTimestamp).format('DD/MM/YYYY - HH:mm')
				: '-',
		});
	};

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFormState({ ...formState, [name]: value });
	};

	const onSave = async () => {
		await networkRequest({
			method: 'PATCH',
			url: `users/${userId}`,
			body: {
				firstName: formState?.firstName,
				lastName: formState?.lastName,
				email: formState?.email,
				permission: formState.permission,
				dob: formState?.dob,
				isActive: formState?.isActive,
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
			successMessage: 'User updated.',
			onSuccess: () => {
				dispatch(getAllUsers());
				router.push('/users');
			},
		});
	};

	return (
		<MainLayout>
			<Loader renderChildren={formState}>
				<Breadcrumb
					links={[
						{ title: 'Dashboard', href: '/dashboard' },
						{ title: 'Users', href: '/users' },
						{ title: `${formState?.username} Profile`, href: '/users/create' },
					]}
				/>
				<h2 className='text-4xl font-bold leading-7 text-gray-900'>
					Update User
				</h2>
				<div className='flex justify-between'></div>
				<p className='mt-2 mb-5 flex items-center text-sm text-gray-500'>
					Update the details of a particular user.
				</p>
				<div className='row'>
					<div className='col-md-6'>
						<Input
							name='username'
							type='text'
							label='Username'
							value={formState?.username}
							disabled
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='lastLogin'
							type='text'
							label='Last login'
							value={formState?.lastLogin}
							disabled
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='firstName'
							type='text'
							label='First Name'
							placeholder='John'
							value={formState?.firstName}
							onChange={changeHandler}
							regex='^[A-Za-z]+ ?[A-Za-z]*$'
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
							regex='^[A-Za-z]+ ?[A-Za-z]*$'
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
							value={formState?.location}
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
							value={formState?.permission}
							onChange={changeHandler}
						/>
					</div>
				</div>
				<div className='row d-flex justify-content-between align-items-center'>
					<div className='col-md-6'>
						<Input
							name='incentivePercentage'
							type='select'
							label='Staff Incentive'
							options={[
								{ label: 'Yes', value: '2.5' },
								{ label: 'No', value: '0' },
							]}
							placeholder='Select a staff incentive'
							value={formState?.incentivePercentage}
							onChange={changeHandler}
						/>
					</div>
					<div className='col-md-2 flex justify-center'>
						<CustomSwitch
							label='Is active'
							value={formState?.isActive}
							onChange={(e) =>
								setFormState({ ...formState, isActive: !formState?.isActive })
							}
						/>
					</div>

					<div className='col-md-4'>
						<CustomButton
							label='Save'
							onClick={onSave}
							loading={loading}
						/>
					</div>
				</div>
			</Loader>
		</MainLayout>
	);
};

export default UpdateUser;
