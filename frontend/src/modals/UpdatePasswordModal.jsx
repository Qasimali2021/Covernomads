import React, { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import toast from 'react-hot-toast';
import Input from '@/components/@general/Input';
import networkRequest from '@/utilities/networkRequest';

const UpdatePasswordModal = ({
	isOpen,
	modalCloseHandler,
	wholesellerAdminId,
}) => {
	const [formState, setFormState] = useState({
		newPassword: '',
		confirmPassword: '',
	});
	const handleChange = (event) => {
		const { name, value } = event?.target;
		setFormState({
			...formState,
			[name]: value,
		});
	};
	const UpdatePassword = () => {
		networkRequest({
			method: 'POST',
			url: `wholesellers/update-password`,
			body: {
				wholesellerAdminId: wholesellerAdminId,
				newPassword: formState?.newPassword,
				confirmPassword: formState?.confirmPassword,
			},
			successMessage: 'Password updated successfully!',
		})
			.then((res) => {
				setFormState({
					newPassword: '',
					confirmPassword: '',
				});
				modalCloseHandler();
			})
			.catch((err) => {
				console.log(err);
			});
	};

	return (
		<Dialog
			open={isOpen}
			onClose={modalCloseHandler}
			fullWidth
			maxWidth='sm'
		>
			<div className='px-6 py-4 border-b border-gray-200'>
				<h2 className='text-xl font-semibold text-gray-800 mb-0'>
					Update Credentials!
				</h2>
			</div>
			<div className='px-6 py-4'>
				<p className='bg-red-200 p-3 rounded text-red-800'>
					Please make sure your password is the same as it is case sensitive.
				</p>
				<div className='col-md-10'>
					<Input
						name='newPassword'
						label='New Password'
						onChange={handleChange}
					/>
				</div>
				<div className='col-md-10'>
					<Input
						name='confirmPassword'
						label='Confirm Password'
						onChange={handleChange}
					/>
				</div>
			</div>
			<div className='flex justify-end px-6 py-4 border-t border-gray-200'>
				<button
					onClick={modalCloseHandler}
					className='px-4 py-2 mr-2 text-sm font-medium text-gray-600 bg-gray-200 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500'
				>
					Close
				</button>
				<button
					onClick={UpdatePassword}
					className='px-4 py-2 text-sm font-medium text-white bg-blue-800 rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500'
				>
					Update
				</button>
			</div>
		</Dialog>
	);
};

export default UpdatePasswordModal;
