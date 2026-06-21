import React from 'react';
import moment from 'moment';
import getAddOnStr from '@/utilities/getAddOnStr';
import roundNumber from '@/utilities/roundNumber';

const PolicySummary = ({ travelDetails, numOfPax, selectedPolicy }) => {
	return (
		<div className='max-w-md mx-auto bg-white shadow-sm border-1 border-gray-200 rounded-lg p-6'>
			<div className='text-xl font-semibold mb-4'>Traveller Summary</div>
			<div className='gap-4 mb-4'>
				<div className='flex justify-between'>
					<span>
						Children
						<span className='text-sm ml-3 text-gray-500'>
							(1 day - 17 years)
						</span>
					</span>
					<span>{numOfPax.children}</span>
				</div>
				<div className='flex justify-between'>
					<span>
						Adults
						<span className='text-sm ml-3 text-gray-500'>
							(18 years - 75 years)
						</span>
					</span>
					<span>{numOfPax.adults}</span>
				</div>
				<div className='flex justify-between'>
					<span>
						Seniors
						<span className='text-sm ml-3 text-gray-500'>
							(76 years - 80 years)
						</span>
					</span>
					<span>{numOfPax.seniors}</span>
				</div>
				<div className='flex justify-between'>
					<span>
						Seniors Plus
						<span className='text-sm ml-3 text-gray-500'>
							(81 years - 85 years){' '}
						</span>
					</span>
					<span>{numOfPax.superSeniors}</span>
				</div>
			</div>
			<div className='border-t border-gray-200 pt-4 mb-4'>
				<div className='flex justify-between mb-2'>
					<span>TRAVEL DURATION</span>
					<span>
						{travelDetails?.return
							? moment(travelDetails.returnDate).diff(
									moment(travelDetails.departureDate),
									'days'
							  ) +
							  1 +
							  ' Days'
							: 'One Way Trip'}
					</span>
				</div>
				<div className='flex justify-between mb-2'>
					<span>PLAN DURATION</span>
					<span>{selectedPolicy?.duration?.max}&nbsp;Days</span>
				</div>
				<div className='flex justify-between mb-2'>
					<span>DEPARTURE</span>
					{travelDetails?.from?.label}
				</div>
				<div className='flex justify-between mb-2'>
					<span>ARRIVAL</span>
					{travelDetails?.to?.label}
				</div>
				<div className='flex justify-between mb-2'>
					<span>ISSUE DATE</span>
					<span>{moment().format('DD-MM-YYYY')}</span>
				</div>
				<div className='flex justify-between mb-2'>
					<span>DEPARTURE DATE</span>
					<span>
						{moment(travelDetails?.departureDate).format('DD-MM-YYYY')}
					</span>
				</div>
				<div className='flex justify-between mb-2'>
					<span>RETURN DATE</span>
					<span>
						{travelDetails?.return
							? moment(travelDetails?.returnDate).format('DD-MM-YYYY')
							: 'N/A'}
					</span>
				</div>
			</div>
			<div className='border-t border-gray-200 pt-4 mb-3'>
				<div className='flex justify-between mb-2'>
					<span>Selected Plan</span>
					<span>Amount</span>
				</div>
				<div className='flex justify-between'>
					<span>{selectedPolicy?.product?.name}</span>
					<span>
						{roundNumber(
							selectedPolicy?.price.AED - selectedPolicy?.addOnTotal,
							2
						)}
					</span>
				</div>
				{/* <div className='flex justify-between mb-4'>
					<span>
						Options:
						<span className='text-[14px] ms-2'>
							{getAddOnStr(selectedPolicy?.addOns)}
						</span>
					</span>
					<span>{roundNumber(selectedPolicy?.addOnTotal, 2)}</span>
				</div> */}
				<div className='flex justify-between font-bold text-lg'>
					<span>Total Premium</span>
					<span>AED {selectedPolicy?.price.AED}</span>
				</div>
				<div className='flex justify-between font-[500] text-sm'>
					<span>(Inclusive of 5% VAT)</span>
				</div>
			</div>
		</div>
	);
};

export default PolicySummary;
