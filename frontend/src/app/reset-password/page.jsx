'use client';
import CustomButton from '@/components/@general/CustomButton';
import Input from '@/components/@general/Input';
import networkRequest from '@/utilities/networkRequest';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ROLES } from '@/exports';
import toast from 'react-hot-toast';

const ResetPassword = () => {
	const router = useRouter();
	const [formState, setFormState] = useState();
	const [loading, setLoading] = useState();

	const [selectedValue, setSelectedValue] = useState('');

	const handleChange = (event) => {
		setSelectedValue(event.target.value);
		changeHandler(event);
	};
	useEffect(() => {
		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [formState]);

	const handleKeyDown = (event) => {
		const { keyCode } = event;
		if (keyCode == 13) ResetPassword();
		return;
	};

	const changeHandler = (event) => {
		const { name, value } = event?.target;
		setFormState({
			...formState,
			[name]: value,
		});
	};
	const [error, setError] = useState();

	const ResetPassword = async () => {
		if (selectedValue === 'CVN_ADMIN') {
			const response = await networkRequest({
				method: 'POST',
				url: 'cvn-admins/reset-password',
				body: {
					...formState,
				},
				auth: false,
				loadingStateSetter: setLoading,
			});
			if (response?.found) {
				toast.success(response?.msg);
				router.push(`/otp-verification/${formState?.email}?role=admin`);
			} else {
				toast.error(response?.msg);
			}
			// if (!accessToken) return;
			// localStorage.setItem('accessToken', accessToken);
			// dispatch(getCurrentUser());
		} else if (selectedValue === 'WHOLE_SELLER') {
			const response = await networkRequest({
				method: 'POST',
				url: 'wholesellers/reset-password',
				body: {
					...formState,
				},
				auth: false,
				loadingStateSetter: setLoading,
			});
			if (response?.found) {
				toast.success(response?.msg);
				router.push(`/otp-verification/${formState?.email}?role=wholeseller`);
			} else {
				toast.error(response?.msg);
			}
		} else {
			const response = await networkRequest({
				method: 'POST',
				url: 'users/reset-password',
				body: {
					...formState,
				},
				auth: false,
				loadingStateSetter: setLoading,
			});
			if (response?.found) {
				toast.success(response?.msg);
				router.push(`/otp-verification/${formState?.email}?role=user`);
			} else {
				toast.error(response?.msg);
			}
		}
	};

	return (
		<div className='min-h-screen bg-gray-100 flex justify-center items-center'>
			<div className='container'>
				<div className='row flex justify-center'>
					<div className='col-xxl-4 col-xl-6 col-lg-8 bg-white shadow-lg rounded-lg p-4'>
						<h1 className='text-center text-2xl font-bold mb-4'>
							Reset Password
						</h1>
						<p className='text-center text-sm mb-4'>Enter your email</p>
						<Input
							name='email'
							label='Email'
							iconClass='fa-user'
							placeholder='john123@gmail.com'
							onChange={changeHandler}
						/>
						{error && <p className='text-red-500'>{error}</p>}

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

						<CustomButton
							label='Confirm'
							iconClass='fa-right-to-bracket'
							loading={loading}
							disabled={formState?.email == ''}
							onClick={ResetPassword}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ResetPassword;
