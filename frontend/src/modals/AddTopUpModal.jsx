import React, { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import toast from 'react-hot-toast';
import Input from '@/components/@general/Input';
import networkRequest from '@/utilities/networkRequest';

const AddTopUpModal = ({ isOpen, modalCloseHandler, id }) => {
	
	const [formState, setFormState] = useState({
		code: '',
		topUpValue: 0,
		remarks: '',
	});
	const handleChange = (event) => {
		const { name, value } = event?.target;
		setFormState({
			...formState,
			[name]: value,
		});
	};

	const getCodeByWholeseller = async () => {
		const { wholeseller } = await networkRequest({
			method: 'GET',
			url: `wholesellers/single-wholeseller?wholesellerId=${id}`,
		});
		
		setFormState({
			...formState,
			code: wholeseller?.code,
		});
		// .then((response) => {
		// 	console.log('try', response);
		// 	// modalCloseHandler();
		// })
		// .catch((err) => {
		// 	console.log(err);
		// });
	};
	useEffect(() => {
		getCodeByWholeseller();
	}, []);
	const AddCredit = async () => {
		await networkRequest({
			method: 'POST',
			url: `wholesellers/credit`,
			body: {
				code: formState?.code,
				topUpValue: parseInt(formState?.topUpValue),
				remarks: formState?.remarks,
			},
			successMessage: 'Credit Added Successfully!',
		})
			.then((res) => {
				setFormState({
					code: '',
					topUpValue: 0,
					remarks: '',
				});
				modalCloseHandler();
			})
			.catch((err) => {
				console.log(err);
			});
	};
	console.log(formState);
	return (
		<Dialog
			open={isOpen}
			onClose={modalCloseHandler}
			fullWidth
			maxWidth='sm'
		>
			<div className='px-6 py-4 border-b border-gray-200'>
				<h2 className='text-xl font-semibold text-gray-800 mb-0'>
					Add Top Up Credit!
				</h2>
			</div>
			<div className='px-6 py-4'>
				<p className='bg-red-200 p-3 rounded text-red-800'>
					Add top up credit to selected whole seller.
				</p>
				<div className='col-md-12'>
					<Input
						name='code'
						label='Code'
						value={formState?.code}
						disabled
					/>
				</div>
				<div className='col-md-12'>
					<Input
						name='topUpValue'
						label='Top Up Value'
						onChange={handleChange}
					/>
				</div>
				<div className='col-md-12'>
					<Input
						name='remarks'
						label='Remarks'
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
					onClick={AddCredit}
					className='px-4 py-2 text-sm font-medium text-white bg-blue-800 rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500'
				>
					Add
				</button>
			</div>
		</Dialog>
	);
};

export default AddTopUpModal;
