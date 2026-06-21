'use client';
import CustomButton from '@/components/@general/CustomButton';
import Input from '@/components/@general/Input';
import { getCurrentUser } from '@/redux/actions/user.actions';
import networkRequest from '@/utilities/networkRequest';
import axios from 'axios';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';

const OTPVerification = () => {
	const router = useRouter();
	const pathname = usePathname();

	let email = pathname.split('/')[2];

	const dispatch = useDispatch();

	const [formState, setFormState] = useState();
	const [loading, setLoading] = useState();

	const [role, setRole] = useState('');

	useEffect(() => {
		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [formState]);

	useEffect(() => {
		const url = new URL(window.location.href);
		const queryRole = url.searchParams.get('role');
		setRole(queryRole);
	}, []);

	const handleKeyDown = (event) => {
		const { keyCode } = event;
		if (keyCode == 8) {
			const inputs = document.querySelectorAll('input');
			const currentIndex = Array.from(inputs).indexOf(document.activeElement);
			const previousInput = inputs[currentIndex + 1];
			if (previousInput) {
				const previousInput = inputs[currentIndex - 1];
				previousInput.focus();
				previousInput.value = '';
			}
		}
		return;
	};

	const changeHandler = (event) => {
		const { name, value } = event?.target;
		setFormState({
			...formState,
			[name]: value,
		});
	};
	const [user, setUser] = useState({});
	const getWholesellerByEmail = async () => {
		const response = await networkRequest({
			method: 'GET',
			url: `wholesellers/wholesellerbyemail?email=${email}`,
			auth: false,
			loadingStateSetter: setLoading,
			// successMessage: `Otp sent!`,
		})
			.then((response) => {
				setUser(response?.wholeseller);
				localStorage.setItem('wholeseller', response?.wholeseller?.wholeseller);
			})
			.catch((error) => {
				console.log('error', error);
			});
	};
	const getUserByEmail = async () => {
		const response = await networkRequest({
			method: 'GET',
			url: `users/userbyemail?email=${email}`,
			auth: false,
			loadingStateSetter: setLoading,
			// successMessage: `Otp sent!`,
		})
			.then((response) => {
				setUser(response?.user);
				localStorage.setItem('user', response?.user?.userId);
			})
			.catch((error) => {
				console.log('error', error);
			});
	};
	console.log('this user', user);

	useEffect(() => {
		if (role === 'user') {
			console.log('user');
			getUserByEmail();
		} else if (role === 'wholeseller') {
			console.log('whole');
			getWholesellerByEmail();
		}
		// if (role == 'admin') {
		// 	getAdminByEmail();
		// }
	}, [role]);

	useEffect(() => {
		for (let i = 1; i <= 5; i++) {
			const handleKeyDown = (event) => {
				if (event.key === 'Backspace') {
					setFormState((prevState) => ({
						...prevState,
						[`otp${i}`]: '',
					}));
					const prevInput = document.getElementById(`otp${i - 1}`);
					if (prevInput) prevInput.focus();
				}
			};
			if (formState?.[`otp${i}`]) {
				const nextInput = document.getElementById(`otp${i + 1}`);
				if (nextInput) nextInput.focus();
			}
		}
	}, [formState]);

	const verifyOTP = async () => {
		const otp = Object.values(formState).join('');
		if (otp === user?.otp) {
			toast.success('OTP verified successfully');
			router.push('/update-password');
		} else toast.error('Invalid OTP');
	};
	return (
		<div className='min-h-screen bg-gray-100 flex justify-center items-center'>
			<div className='container'>
				<div className='row flex justify-center'>
					<div className='col-xxl-4 col-xl-6 col-lg-8 bg-white shadow-lg rounded-lg p-4'>
						<h1 className='text-center text-2xl font-bold mb-4'>
							OTP Verification
						</h1>
						<p className='text-center text-sm mb-4'>
							Enter the 6 digits OTP sent to your registered email.
						</p>
						<div className='flex justify-center items-center gap-2 w-full'>
							<Input
								name='otp1'
								id='otp1'
								inputClasses='text-center text-2xl'
								onChange={changeHandler}
								maxLength={1}
								onKeyDown={handleKeyDown}
							/>
							<Input
								name='otp2'
								id='otp2'
								inputClasses='text-center text-2xl'
								onChange={changeHandler}
								onKeyDown={handleKeyDown}
								maxLength={1}
							/>
							<Input
								name='otp3'
								id='otp3'
								inputClasses='text-center text-2xl'
								onChange={changeHandler}
								onKeyDown={handleKeyDown}
								maxLength={1}
							/>
							<Input
								name='otp4'
								id='otp4'
								inputClasses='text-center text-2xl'
								onChange={changeHandler}
								onKeyDown={handleKeyDown}
								maxLength={1}
							/>
							<Input
								name='otp5'
								id='otp5'
								inputClasses='text-center text-2xl'
								onChange={changeHandler}
								onKeyDown={handleKeyDown}
								maxLength={1}
							/>
							<Input
								name='otp6'
								id='otp6'
								inputClasses='text-center text-2xl'
								onChange={changeHandler}
								onKeyDown={handleKeyDown}
								maxLength={1}
							/>
						</div>
						{/* {<p className='text-red-500'>{error}</p>} */}

						<CustomButton
							label='Continue'
							iconClass='fa-right-to-bracket'
							loading={loading}
							disabled={
								!formState?.otp1 ||
								!formState?.otp2 ||
								!formState?.otp3 ||
								!formState?.otp4 ||
								!formState?.otp5 ||
								!formState?.otp6
							}
							onClick={verifyOTP}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

export default OTPVerification;
