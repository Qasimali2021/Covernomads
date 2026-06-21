import React from 'react';
import Dialog from '@mui/material/Dialog';

const ConfirmationModal = ({
	isOpen,
	modalCloseHandler,
	title,
	details,
	confirmText,
	cancelText,
	onConfirm,
	onCancel,
}) => {
	const confirmAction = () => {
		onConfirm();
		modalCloseHandler();
	};
	return (
		<Dialog
			open={isOpen}
			onClose={modalCloseHandler}
			fullWidth
			maxWidth='sm'
		>
			<div className='px-6 py-4 border-b border-gray-200'>
				<h2 className='text-xl font-semibold text-gray-800 mb-0'>{title}</h2>
			</div>
			<div className='px-6 py-4'>{details}</div>
			<div className='flex justify-end px-6 py-4 border-t border-gray-200'>
				<button
					onClick={onCancel || modalCloseHandler}
					className='px-4 py-2 mr-2 text-sm font-medium text-gray-600 bg-gray-200 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500'
				>
					{cancelText || 'Cancel'}
				</button>
				<button
					onClick={confirmAction}
					className='px-4 py-2 text-sm font-medium text-white bg-orange-500 rounded hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500'
				>
					{confirmText || 'Confirm'}
				</button>
			</div>
		</Dialog>
	);
};

export default ConfirmationModal;
