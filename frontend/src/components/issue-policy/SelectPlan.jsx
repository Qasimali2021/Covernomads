import CustomButton from '@/components/@general/CustomButton';
import React from 'react';
import { IconButton } from '@mui/material';
import { useDispatch } from 'react-redux';
import { selectAddOnModal } from '@/redux/actions/modal.actions';
import PlanBenefits from './PlanBenefits';

const SelectPlan = ({ policies, setSelectedPolicy, nextStep, prevStep }) => {
	const dispatch = useDispatch();
	console.log('policies====>>>>>', policies);
	const selectPolicy = (policy) => {
		if (policy.product.code !== 'ELTNMD') {
			setSelectedPolicy({ ...policy, addOnTotal: 0, addOns: [] });
			nextStep();
		} else
			dispatch(
				selectAddOnModal({
					isOpen: true,
					selectedPolicy: policy,
					setSelectedPolicy,
					onContinue: nextStep,
				})
			);
	};

	return (
		<React.Fragment>
			<div className='flex items-center mb-5'>
				<IconButton
					sx={{ marginRight: '15px' }}
					onClick={prevStep}
				>
					<i className='fas fa-arrow-left'></i>
				</IconButton>
				<h2 className='text-4xl font-bold leading-7 text-gray-900'>
					Choose a plan
				</h2>
			</div>

			<div className='row'>
				{policies?.map((policy) => (
					<div className='col-md-12'>
						<div className='p-0 my-4 bg-white rounded-lg border-1 border-gray-200 overflow-hidden'>
							<div className='md:flex xs:flex-1'>
								<div className='p-6 flex-1'>
									<div className='flex'>
										<div className='w-[20%]'>
											<h2 className='text-xl font-bold mb-2'>
												{policy?.product?.name}
												{policy?.isAnnual && ' - (Annual)'}
											</h2>
											<p className='text-gray-600 mb-1'>
												<span className='font-bold'>Validity:</span>
												&nbsp;
												{policy?.duration?.max >= 90
													? 'Multiple Trips'
													: '1 Trip'}
											</p>
											<p className='text-gray-600 mb-4 break-words'>
												<span className='font-bold'>Coverage:</span>
												&nbsp;
												{policy.coverage.name}
											</p>
											<div
												className='flex mt-4 cursor-pointer hover:underline'
												onClick={() =>
													window.open(
														policy.product.termsAndConditions,
														'_blank'
													)
												}
											>
												<i className='fas fa-download mr-3 mt-[2px]'></i>
												<p className='text-gray-600 m-0'>
													<span className='font-bold'>
														Terms and Conditions
													</span>
												</p>
											</div>
										</div>
										<PlanBenefits benefits={policy?.product?.benefits} />
									</div>
								</div>
								<div className='text-white flex flex-col mt-5 items-center md:w-[20%] xs:w-[100%]'>
									<div className='bg-blue-800 p-6 rounded-md'>
										<div className='text-2xl font-bold mb-2 text-center'>
											{policy?.price.AED} AED
										</div>
										<CustomButton
											label='Select plan'
											type='secondary-thin'
											onClick={() => selectPolicy(policy)}
										/>
									</div>
								</div>
							</div>
						</div>
					</div>
				))}
			</div>
		</React.Fragment>
	);
};

export default SelectPlan;
