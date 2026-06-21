import React, { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import networkRequest from '@/utilities/networkRequest';
import Input from '@/components/@general/Input';
import CustomButton from '@/components/@general/CustomButton';

const RaiseTicketModal = ({ isOpen, modalCloseHandler, policyId, policy }) => {
	const [isTicketRaised, setIsTicketRaised] = useState(false);
	const [loading, setLoading] = useState(false);
	const [pdfFile, setPdfFile] = useState(null);
	const [formState, setFormState] = useState({
		type: 'Policy Cancellation Request',
		message: '',
	});
	const changeHandler = (event) => {
		const { name, value } = event?.target;
		setFormState({
			...formState,
			[name]: value,
		});
	};
	const handleFileChange = (event) => {
		const file = event.target.files[0];

		if (file && file.type === 'application/pdf') {
			setPdfFile(file);
		} else {
			alert('Please upload a valid PDF file.');
			setPdfFile(null);
		}
	};
	const isFormValid = () => {
		if (formState.message == '') {
			return false;
		} else if (!pdfFile) {
			return false;
		}
		return true;
	};
	const onContinue = async () => {
		let formData = new FormData();

		formData.append('subject', formState.type);
		formData.append('message', formState.message);
		formData.append('file', pdfFile);

		await networkRequest({
			method: 'POST',
			url: `policies/ticket/${policyId}`,
			body: formData,
			loadingStateSetter: setLoading,
			successMessage: 'Ticket sent successfully!',
			onSuccess: modalCloseHandler,
		});
		setIsTicketRaised(true);
	};

	return (
		<Dialog
			open={isOpen}
			onClose={modalCloseHandler}
			fullWidth
			maxWidth='sm'
		>
			{policy.status === 'Cancelled' ? (
				<>
					<div className='px-6 py-4 border-b border-gray-200'>
						<h2 className='text-xl font-semibold text-gray-800 mb-0 pb-8'>
							Ticket Status
						</h2>
						<h2 className='text-xl font-semibold text-gray-800 mb-0'>
							Status: <span className='text-red-600'>{policy.status}</span>
						</h2>
						<p>Your cancellation ticket has been approved.</p>
					</div>
					<div className='flex justify-end px-6 py-4 border-t border-gray-200'>
						<button
							onClick={modalCloseHandler}
							className='px-4 py-2 mr-2 text-sm font-medium text-gray-600 bg-gray-200 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500'
						>
							Done
						</button>
					</div>
				</>
			) : (
				<>
					<div className='px-6 py-4 border-b border-gray-200'>
						<h2 className='text-xl font-semibold text-gray-800 mb-0 '>
							Enter details of ticket
						</h2>
						{isTicketRaised ? (
							<>
								<h2 className='text-xl font-semibold text-gray-800 mb-0'>
									Status: <span className='text-orange-500'>Pending</span>
								</h2>
								<p>
									Your ticket has been raised for Admin. Once Admin will approve
									it, you will be notified here.
								</p>
							</>
						) : (
							<h2 className='text-xl font-semibold text-gray-800 mb-0'>
								Status: <span className='text-green-600'>{policy.status}</span>
							</h2>
						)}
					</div>
					<div className='px-6 py-4'>
						<Input
							type='select'
							name='type'
							label='Type'
							options={[
								// { label: 'Amendment', value: 'Policy Amendment Request' },
								{ label: 'Cancellation', value: 'Policy Cancellation Request' },
							]}
							placeholder='Select request type...'
							value={formState.type}
							// onChange={changeHandler}
							disabled
						/>
						<Input
							type='textarea'
							name='message'
							label='Mention Reason of Cancellation'
							value={formState.message}
							onChange={changeHandler}
						/>
						<Input
							name='file'
							type='file'
							label='Upload Replacement COI'
							accept='application/pdf'
							required={true}
							onChange={handleFileChange}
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
								label='Raise Ticket'
								type='secondary-thin'
								disabled={!isFormValid()}
								loading={loading}
								onClick={onContinue}
							/>
						</div>
					</div>
				</>
			)}
		</Dialog>
	);
};

export default RaiseTicketModal;
