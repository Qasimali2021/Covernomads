import React, { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import networkRequest from '@/utilities/networkRequest';
import Input from '@/components/@general/Input';
import roundNumber from '@/utilities/roundNumber';

const SelectAddOnModal = ({
	isOpen,
	modalCloseHandler,
	selectedPolicy,
	setSelectedPolicy,
	onContinue,
}) => {
	const [addOns, setAddOns] = useState([]);
	const [selectedAddOns, setSelectedAddOns] = useState([]);

	useEffect(() => {
		getAddOns();
	}, []);

	const getAddOns = async () => {
		const { addOns } = await networkRequest({
			method: 'GET',
			url: 'add-ons',
		});
		setAddOns(
			addOns?.map((addOn) => {
				return {
					...addOn,
					price: roundNumber(selectedPolicy.price.AED * addOn?.multiplier, 2),
				};
			})
		);
	};

	const handleCheck = (checked, addOn) => {
		if (checked) {
			setSelectedAddOns([...selectedAddOns, addOn]);
		} else {
			setSelectedAddOns(
				selectedAddOns?.filter(
					(prevAddOn) => prevAddOn?.addOnId !== addOn?.addOnId
				)
			);
		}
	};

	const handleSubmit = () => {
		let addOnTotal = 0;
		selectedAddOns?.map((addOn) => (addOnTotal += addOn?.price));
		setSelectedPolicy({
			...selectedPolicy,
			price: { AED: roundNumber(selectedPolicy.price.AED + addOnTotal, 2) },
			addOnTotal,
			addOns: selectedAddOns,
		});
		onContinue();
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
				<h2 className='text-xl font-semibold text-gray-800 mb-0'>
					Select add ons
				</h2>
			</div>
			<div className='px-6 py-4'>
				{addOns?.map((addOn) => {
					return (
						<div className='row mb-2'>
							<div className='col-1'>
								<input
									type='checkbox'
									onChange={(e) => handleCheck(e?.target?.checked, addOn)}
								/>
							</div>
							<div className='col-6 flex items-center'>
								<label className='block text-gray-500 text-xs font-medium uppercase'>
									{addOn?.label}
								</label>
							</div>
							<div className='col-5 flex justify-end'>
								<p className='block text-black-500 text-md font-medium uppercase mb-0'>
									+ {addOn?.price} AED
								</p>
							</div>
						</div>
					);
				})}
			</div>
			<div className='flex justify-end px-6 py-4 border-t border-gray-200'>
				<button
					onClick={handleSubmit}
					className='px-4 py-2 text-sm font-medium text-white bg-orange-500 rounded hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500'
				>
					Continue
				</button>
			</div>
		</Dialog>
	);
};

export default SelectAddOnModal;
