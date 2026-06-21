import CustomButton from '@/components/@general/CustomButton';
import React, { useEffect, useState } from 'react';
import { IconButton } from '@mui/material';
import PolicySummary from './PolicySummary';
import PassengersTable from '../tables/PassengersTable';
import Input from '../@general/Input';
import networkRequest from '@/utilities/networkRequest';
import { useDispatch } from 'react-redux';
import { getCurrentUser } from '@/redux/actions/user.actions';
import { confirmationModal } from '@/redux/actions/modal.actions';
import { usePathname } from 'next/navigation';
import { getCurrentWholeSeller } from '@/redux/actions/wholeseller.actions';
import { getCurrentCvnAdmin } from '@/redux/actions/cvnadmin.actions';

const PolicyConfirmation = ({
	travelDetails,
	numOfPax,
	selectedPolicy,
	passengerInfo,
	setTravelDetails,
	setCreatedPolicy,
	nextStep,
	prevStep,
}) => {
	const dispatch = useDispatch();
	const url = usePathname();
	const [urlState, setUrlState] = useState(url);
	useEffect(() => {
		setUrlState(url);
	}, [url]);

	const [resLoading, setResLoading] = useState(false);

	const savePolicy = async () => {
		if (urlState.startsWith('/wholesaler/')) {
			await networkRequest({
				method: 'POST',
				url: 'policies',
				body: {
					returnTrip: travelDetails.return,
					from: travelDetails.from.value,
					to: travelDetails.to.value,
					family: travelDetails.family,
					departureDate: travelDetails.departureDate,
					...(travelDetails.return && { returnDate: travelDetails.returnDate }),
					priceFactorId: selectedPolicy.priceFactorId,
					...(travelDetails.remarks && { remarks: travelDetails.remarks }),
					...(selectedPolicy.addOns.length > 0 && {
						addOns: selectedPolicy.addOns.map((addOn) => addOn?.addOnId),
					}),
					agencyId: travelDetails.agencyId,
					userId: travelDetails.userId,
					passengers: passengerInfo.map((passenger) => {
						return {
							type: passenger.type.toUpperCase(),
							firstName: passenger.firstName,
							lastName: passenger.lastName,
							gender: passenger.gender,
							nationality: passenger.nationality.value,
							dob: passenger.dob,
							passportNumber: passenger.passportNumber,
							countryOfResidence: passenger.countryOfResidence.value,
							email: passenger.email,
							mobileNumber: passenger?.mobileNumber,
							cityOfResidence: passenger?.cityOfResidence?.value,
						};
					}),
				},
				loadingStateSetter: setResLoading,
				successMessage: 'Policy created successfully!',
				onSuccess: ({ policy }) => {
					setCreatedPolicy(policy);
					dispatch(getCurrentWholeSeller());
					nextStep();
				},
			});
		} else {
			await networkRequest({
				method: 'POST',
				url: 'policies',
				body: {
					returnTrip: travelDetails.return,
					from: travelDetails.from.value,
					to: travelDetails.to.value,
					family: travelDetails.family,
					departureDate: travelDetails.departureDate,
					...(travelDetails.return && { returnDate: travelDetails.returnDate }),
					priceFactorId: selectedPolicy.priceFactorId,
					...(travelDetails.remarks && { remarks: travelDetails.remarks }),
					...(selectedPolicy.addOns.length > 0 && {
						addOns: selectedPolicy.addOns.map((addOn) => addOn?.addOnId),
					}),
					agencyId: travelDetails.agencyId,
					userId: travelDetails.userId,
					passengers: passengerInfo.map((passenger) => {
						return {
							type: passenger.type.toUpperCase(),
							firstName: passenger.firstName,
							lastName: passenger.lastName,
							gender: passenger.gender,
							nationality: passenger.nationality.value,
							dob: passenger.dob,
							passportNumber: passenger.passportNumber,
							countryOfResidence: passenger.countryOfResidence.value,
							email: passenger.email,
							mobileNumber: passenger?.mobileNumber,
							cityOfResidence: passenger?.cityOfResidence?.value,
						};
					}),
				},
				loadingStateSetter: setResLoading,
				successMessage: 'Policy created successfully!',
				onSuccess: ({ policy }) => {
					setCreatedPolicy(policy);
					if (urlState.startsWith('/admin/')) {
						dispatch(getCurrentCvnAdmin());
						nextStep();
					} else {
						dispatch(getCurrentUser());
						nextStep();
					}
				},
			});
		}
	};

	const openConfirmationModal = () => {
		dispatch(
			confirmationModal({
				isOpen: true,
				title: 'Are you sure you want to issue this policy?',
				details: (
					<p className='bg-red-200 p-3 rounded text-red-800'>
						If you choose to submit and issue the policy, you may not be able to
						amend the information later or cancel the policy as per the
						cancellation terms defined by insurance company.
					</p>
				),
				cancelText: 'Go back',
				onConfirm: savePolicy,
				onCancel: () => {
					dispatch(confirmationModal({ isOpen: false }));
					prevStep();
				},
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
					Confirmation
				</h2>
			</div>
			<div className='row g-5'>
				<div className='col-md-8'>
					<h3 className='text-3xl font-bold leading-7 text-gray-900 mb-4'>
						Traveller Details
					</h3>
					<PassengersTable passengers={passengerInfo} />
					<h4 className='text-2xl font-bold leading-7 text-gray-900 mb-4 mt-4'>
						LPO Number / Remarks
					</h4>
					<Input
						value={travelDetails?.remarks}
						onChange={(e) =>
							setTravelDetails({ ...travelDetails, remarks: e?.target?.value })
						}
					/>
				</div>
				<div className='col-md-4 mt-0'>
					<div
						className='sticky-top'
						style={{ top: '5vh' }}
					>
						<PolicySummary
							travelDetails={travelDetails}
							numOfPax={numOfPax}
							selectedPolicy={selectedPolicy}
						/>
						<div className='mt-3' />
						<CustomButton
							label='Issue Policy'
							iconClass='fa-arrow-right'
							iconPosition='end'
							onClick={openConfirmationModal}
							loading={resLoading}
						/>
					</div>
				</div>
			</div>
		</React.Fragment>
	);
};

export default PolicyConfirmation;
