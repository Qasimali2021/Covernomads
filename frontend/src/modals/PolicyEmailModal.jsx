import React, { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import networkRequest from '@/utilities/networkRequest';
import Input from '@/components/@general/Input';
import CustomButton from '@/components/@general/CustomButton';

const PolicyEmailModal = ({
	isOpen,
	modalCloseHandler,
	policyId,
	defaultEmail,
}) => {
	const [loading, setLoading] = useState(false);
	const [email, setEmail] = useState(defaultEmail);

	const onContinue = async () => {
		await networkRequest({
			method: 'POST',
			url: `policies/email/${policyId}`,
			body: { email: email.replace(';', ',') },
			loadingStateSetter: setLoading,
			successMessage: 'Email sent successfully!',
			onSuccess: modalCloseHandler,
		});
	};

	const isEmailValid = () => {
		if (
			email == '' ||
			!/^([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})(;\s*[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})*$/.test(
				email
			)
		)
			return false;
		return true;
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
					Enter email to send policy
				</h2>
			</div>
			<div className='px-6 py-4'>
				<Input
					type='text'
					label='Email'
					value={email}
					onChange={(e) => setEmail(e?.target?.value)}
				/>
			</div>
			<div className='flex justify-end px-6 py-4 border-t border-gray-200'>
				<button
					onClick={modalCloseHandler}
					className='px-4 py-2 mr-2 text-sm font-medium text-gray-600 bg-gray-200 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500'
				>
					Cancel
				</button>
				<div className='w-[25%]'>
					<CustomButton
						label='Send Email'
						type='secondary-thin'
						disabled={!isEmailValid()}
						loading={loading}
						onClick={onContinue}
					/>
				</div>
			</div>
		</Dialog>
	);
};

export default PolicyEmailModal;
