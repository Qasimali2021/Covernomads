import React, { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import toast from 'react-hot-toast';
import networkRequest from '@/utilities/networkRequest';
import CustomButton from '@/components/@general/CustomButton';

const PolicyCancelConfirmModel = ({
	isOpen,
	modalCloseHandler,
	policyId,
	policy,
}) => {
	const [loading, setLoading] = useState(false);
	const cancelPolicy = () => {
		setLoading(true);
		const { msg } = networkRequest({
			url: `policies/update-policy-status`,
			method: 'PATCH',
			body: {
				policyId: policyId,
				cancellation: false,
				status: 'cancelled',
				type: 'accept',
			},
		})
			.then((res) => {
				setLoading(false);
				toast.success(res?.msg);
				window.location.reload();
			})
			.catch((err) => {
				setLoading(false);
				toast.error(err?.msg);
				window.location.reload();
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
					Policy Cancel Confirmation
				</h2>
			</div>
			<div className='px-6 py-4'>
				<p className='bg-red-200 p-3 rounded text-red-800'>
					Are you sure you want to cancel this policy? A reversal of AED{' '}
					{policy?.deductionAgency} will be credited back to the agency and AED{' '}
					{policy?.deductionWholeseller} wholesaler
				</p>
				{/* <div className='bg-gray-100 p-3 rounded mt-3'>
					<div>
						<code>username: {user?.username}</code>
					</div>
					<div>
						<code>password: {user?.password}</code>
					</div>
				</div> */}
			</div>
			<div className='flex justify-end px-6 py-4 border-t border-gray-200'>
				<button
					onClick={modalCloseHandler}
					className='px-4 py-2 mr-2 text-sm font-medium text-gray-600 bg-gray-200 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500'
				>
					Close
				</button>
				<CustomButton
					onClick={cancelPolicy}
					disabled={loading}
					loading={loading}
					label={'Confirm'}
					className='px-4 py-2 text-sm font-medium text-white bg-blue-800 rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500'
				/>
			</div>
		</Dialog>
	);
};

export default PolicyCancelConfirmModel;
