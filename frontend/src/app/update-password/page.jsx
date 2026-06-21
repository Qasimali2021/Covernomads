'use client';
import CustomButton from '@/components/@general/CustomButton';
import Input from '@/components/@general/Input';
import { getCurrentUser } from '@/redux/actions/user.actions';
import networkRequest from '@/utilities/networkRequest';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { ROLES } from '@/exports';
import NavLink from '@/components/layout/NavLink';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { getCurrentCvnAdmin } from '@/redux/actions/cvnadmin.actions';
import { getCurrentWholeSeller } from '@/redux/actions/wholeseller.actions';
import toast from 'react-hot-toast';

const updatePassword = () => {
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
		if (keyCode == 13) updatePassword();
		return;
	};

	const changeHandler = (event) => {
		const { name, value } = event?.target;
		setFormState({
			...formState,
			[name]: value,
		});
	};

	const updatePassword = async () => {
		if (formState?.password == '' || formState?.confirmPassword == '') {
			toast.error('Password is required !');
			return;
		}
		if (formState?.password !== formState?.confirmPassword) {
			toast.error('Password does not match !');
			return;
		}

		if (localStorage.getItem('user')) {
			await networkRequest({
				method: 'POST',
				url: 'users/forgot-password-update',
				body: {
					newPassword: formState?.password,
					confirmPassword: formState?.confirmPassword,
					userId: localStorage.getItem('user'),
				},
				auth: false,
				loadingStateSetter: setLoading,
			})
				.then((res) => {
					if (res?.success) {
						toast.success(res?.msg);
						router.push('/log-in');
						localStorage.removeItem('user');
					} else {
						toast.error(response?.msg);
					}
				})
				.catch((err) => console.log(err));
		} else if (localStorage.getItem('wholeseller')) {
			await networkRequest({
				method: 'POST',
				url: 'wholesellers/forgot-password-update',
				body: {
					newPassword: formState?.password,
					confirmPassword: formState?.confirmPassword,
					wholesellerAdminId: localStorage.getItem('wholeseller'),
				},
				auth: false,
				loadingStateSetter: setLoading,
			})
				.then((res) => {
					if (res?.success) {
						toast.success(res?.msg);
						router.push('/log-in');
						localStorage.removeItem('wholeseller');
					} else {
						toast.error(response?.msg);
					}
				})
				.catch((err) => console.log(err));
		} else null;
	};
	return (
		<div className='min-h-screen bg-gray-100 flex justify-center items-center'>
			<div className='container'>
				<div className='row flex justify-center'>
					<div className='col-xxl-4 col-xl-6 col-lg-8 bg-white shadow-lg rounded-lg p-4'>
						<h1 className='text-center text-2xl font-bold mb-4'>
							Update Password
						</h1>
						<p className='text-center text-sm mb-4'>
							Make sure to enter your new password correctly.
						</p>
						<Input
							name='password'
							label='Password'
							onChange={changeHandler}
						/>
						<Input
							name='confirmPassword'
							label='Confirm Password'
							onChange={changeHandler}
						/>

						<CustomButton
							label='Update'
							iconClass='fa-right-to-bracket'
							loading={loading}
							onClick={updatePassword}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

export default updatePassword;
