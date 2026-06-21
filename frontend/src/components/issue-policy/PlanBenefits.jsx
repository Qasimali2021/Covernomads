import CustomButton from '@/components/@general/CustomButton';
import React, { useState } from 'react';
import { IconButton } from '@mui/material';
import { useDispatch } from 'react-redux';
import { selectAddOnModal } from '@/redux/actions/modal.actions';

const PlanBenefits = ({ benefits }) => {
	const [showAll, setShowAll] = useState(false);

	return (
		<ul className='space-y-2 ml-4'>
			<div className='mb-2'>
				{benefits?.slice(0, showAll ? benefits?.length : 6)?.map((benefit) => {
					return (
						<li className='flex place-items-baseline text-gray-600 gap-2'>
							<i className='fas fa-check text-green-500 mr-2'></i>
							<p> {benefit?.item}</p>
							<h6 className='whitespace-nowrap font-bold'>{benefit?.value}</h6>
						</li>
					);
				})}
			</div>
			{!showAll ? (
				<div
					className='cursor-pointer d-inline text-blue-500'
					onClick={() => setShowAll(true)}
				>
					<i class='fa-solid fa-chevron-down mr-2'></i>
					See more
				</div>
			) : (
				<div
					className='cursor-pointer d-inline text-blue-500'
					onClick={() => setShowAll(false)}
				>
					<i class='fa-solid fa-chevron-up mr-2'></i>
					See less
				</div>
			)}
		</ul>
	);
};

export default PlanBenefits;
