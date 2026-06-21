import React, { useEffect, useState } from 'react';
import CustomButton from '../@general/CustomButton';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import roundNumber from '@/utilities/roundNumber';
import { usePathname } from 'next/navigation';

const PolicyCreated = ({
	travelDetails,
	numOfPax,
	selectedPolicy,
	createdPolicy,
	passengerInfo,
	prevStep,
}) => {
	const router = useRouter();
	const url = usePathname();
	const [urlState, setUrlState] = useState(url);
	useEffect(() => {
		setUrlState(url);
	}, [url]);
	const backToDashboard = () => {
		if (urlState.startsWith('/wholesaler/')) {
			router.push('/wholesaler/dashboard');
		} else if (urlState.startsWith('/admin/')) {
			router.push('/admin/dashboard');
		} else {
			router.push('/dashboard');
		}
	};
	return (
		<React.Fragment>
			<h2 className='text-4xl font-bold leading-7 text-gray-900'>
				Policy created successfully!
			</h2>
			<div className='row d-flex justify-content-center mt-4'>
				<div className='col-md-6'>
					<div className='max-w-md mx-auto bg-white shadow-sm border-1 border-gray-200 rounded-lg p-6'>
						<div className='text-xl font-semibold mb-4'>Policy</div>
						<div className='flex justify-between'>
							<span>Policy Number:</span>
							<span>{createdPolicy.number}</span>
						</div>
						<div className='flex justify-between mt-2 mb-2'>
							<a
								className='text-blue-500 underline font-[600]'
								href={createdPolicy.coi}
								target='__blank'
							>
								<i class='fa-solid fa-download mr-2'></i>
								COI
							</a>
							<a
								className='text-blue-500 underline font-[600]'
								href={createdPolicy.invoice}
								target='__blank'
							>
								<i class='fa-solid fa-download mr-2'></i>
								Invoice
							</a>
						</div>
						<div className='flex justify-between'>
							<a
								className='text-blue-500 underline font-[600]'
								href={createdPolicy.receipt}
								target='__blank'
							>
								<i class='fa-solid fa-download mr-2'></i>
								Receipt
							</a>
							<a
								className='text-blue-500 underline font-[600]'
								href={createdPolicy.termsAndConditions}
								target='__blank'
							>
								<i class='fa-solid fa-download mr-2'></i>
								Terms & Conditions
							</a>
						</div>
						<div className='border-t border-gray-200 gap-4 mb-4 mt-4 pt-4'>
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
								<span>{selectedPolicy?.duration?.max}&nbsp; Days</span>
							</div>
							<div className='flex justify-between mb-2'>
								<span>DEPARTURE</span>
								<span>{travelDetails?.from?.label}</span>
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
										createdPolicy?.premiumExclVat.AED -
											selectedPolicy?.addOnTotal * 0.95,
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
								<span>{roundNumber(selectedPolicy?.addOnTotal * 0.95, 2)}</span>
							</div> */}
							<div className='flex justify-between mb-4'>
								<span>VAT (5%)</span>
								<span>{roundNumber(createdPolicy?.vat.AED, 2)}</span>
							</div>
							<div className='flex justify-between font-bold text-lg'>
								<span>Total Premium</span>
								<span>
									AED {roundNumber(createdPolicy?.totalPremium.AED, 2)}
								</span>
							</div>
						</div>
						<CustomButton
							label='Back to Dashboard'
							iconClass='fa-arrow-right'
							iconPosition='end'
							onClick={backToDashboard}
						/>
					</div>
				</div>
			</div>
		</React.Fragment>
	);
};

export default PolicyCreated;
