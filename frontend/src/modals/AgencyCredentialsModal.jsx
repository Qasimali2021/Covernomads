import React from 'react';
import Dialog from '@mui/material/Dialog';
import toast from 'react-hot-toast';

const AgencyCredentialsModal = ({ isOpen, modalCloseHandler, user }) => {
	const copyCreds = () => {
		navigator.clipboard.writeText(
			`username: ${user?.username}\npassword: ${user?.password}`
		);
		toast.success('Credentials copied!');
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
					Agency created successfully!
				</h2>
			</div>
			<div className='px-6 py-4'>
				<p className='bg-red-200 p-3 rounded text-red-800'>
					Please make sure to copy the user's credentials right now as you will
					NOT be able to access these again.
				</p>
				<div className='bg-gray-100 p-3 rounded mt-3'>
					<div>
						<code>username: {user?.username}</code>
					</div>
					<div>
						<code>password: {user?.password}</code>
					</div>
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
					onClick={copyCreds}
					className='px-4 py-2 text-sm font-medium text-white bg-blue-800 rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500'
				>
					Copy Credentials
				</button>
			</div>
		</Dialog>
	);
};

export default AgencyCredentialsModal;
