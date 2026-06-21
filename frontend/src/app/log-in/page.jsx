'use client';
import CustomButton from '@/components/@general/CustomButton';
import Input from '@/components/@general/Input';
import { ROLES } from '@/exports';
import { getCurrentCvnAdmin } from '@/redux/actions/cvnadmin.actions';
import { getCurrentUser } from '@/redux/actions/user.actions';
import { getCurrentWholeSeller } from '@/redux/actions/wholeseller.actions';
import networkRequest from '@/utilities/networkRequest';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

const Login = () => {
	const router = useRouter();
	const dispatch = useDispatch();

	const [formState, setFormState] = useState();
	const [loading, setLoading] = useState();

	useEffect(() => {
		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [formState]);

	const handleKeyDown = (event) => {
		const { keyCode } = event;
		if (keyCode == 13) logInUser();
		return;
	};

	const changeHandler = (event) => {
		const { name, value } = event?.target;
		setFormState({
			...formState,
			[name]: value,
		});
	};
	const [selectedValue, setSelectedValue] = useState('');

	const handleChange = (event) => {
		setSelectedValue(event.target.value);
		changeHandler(event);
	};

	const logInUser = async () => {
		if (selectedValue === 'CVN_ADMIN') {
			const { accessToken } = await networkRequest({
				method: 'POST',
				url: 'cvn-admins/log-in',
				body: {
					...formState,
				},
				auth: false,
				loadingStateSetter: setLoading,
				successMessage: `Welcome!`,
			});
			if (!accessToken) return;
			localStorage.setItem('accessToken', accessToken);
			dispatch(getCurrentCvnAdmin());
			router.push('/admin/dashboard');
		} else if (selectedValue === 'WHOLE_SELLER') {
			const { accessToken } = await networkRequest({
				method: 'POST',
				url: 'wholesellers/log-in',
				body: {
					...formState,
				},
				auth: false,
				loadingStateSetter: setLoading,
				successMessage: `Welcome!`,
			});
			if (!accessToken) return;

			localStorage.setItem('accessToken', accessToken);
			dispatch(getCurrentWholeSeller());
			router.push('/wholesaler/dashboard');
		} else {
			console.log('//sh  This is Else branch ');
			const { accessToken } = await networkRequest({
				method: 'POST',
				url: 'users/log-in',
				body: {
					...formState,
				},
				auth: false,
				loadingStateSetter: setLoading,
				successMessage: `Welcome!`,
			});
			if (!accessToken) return;
			localStorage.setItem('accessToken', accessToken);
			dispatch(getCurrentUser());
			router.push('/dashboard');
		}
	};
	return (
		<div className='min-h-screen bg-gray-100 flex justify-center items-center'>
			<div className='container'>
				<div className='row flex justify-center'>
					<div className='col-xxl-4 col-xl-6 col-lg-8 bg-white shadow-lg rounded-lg p-4'>
						<h1 className='text-center text-2xl font-bold mb-4'>Log In</h1>
						<p className='text-center text-sm mb-4'>
							These credentials are provided by your admin.
						</p>
						<Input
							name='username'
							label='Username'
							iconClass='fa-user'
							placeholder='john_14'
							onChange={changeHandler}
						/>
						<Input
							name='password'
							type='password'
							label='Password'
							iconClass='fa-lock'
							placeholder='*******'
							onChange={changeHandler}
						/>
						{ROLES && (
							<Input
								type='select'
								label='Profile'
								name='roles'
								options={ROLES}
								value={selectedValue === '' ? ROLES[0].value : selectedValue}
								onChange={handleChange}
							/>
						)}
						<p
							onClick={() => router.push('/reset-password')}
							className='text-center text-blue-800 text-sm cursor-pointer'
						>
							Forgot Password
						</p>
						{/* <FormControl
							fullWidth
							className='pb-4'
						>
							<InputLabel id='dropdown-label'>Select a ROLE</InputLabel>
							<Select
								labelId='dropdown-label'
								id='dropdown'
								value={selectedValue}
								label='Select a ROLE'
								className=''
								onChange={handleChange}
								sx={{
									'& .MuiOutlinedInput-notchedOutline': {
										borderColor: 'orange',
									},
									'&:hover .MuiOutlinedInput-notchedOutline': {
										borderColor: 'orange',
									},
									'&.Mui-focused .MuiOutlinedInput-notchedOutline': {
										borderColor: 'orange',
									},
								}}
							>
								{ROLES &&
									ROLES?.map((role) => (
										<MenuItem value={10}>{role?.title}</MenuItem>
									))}
							</Select>
						</FormControl> */}
						<CustomButton
							label='Continue'
							iconClass='fa-right-to-bracket'
							loading={loading}
							onClick={logInUser}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Login;
