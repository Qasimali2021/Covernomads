import React, { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import networkRequest from '@/utilities/networkRequest';
import Input from '@/components/@general/Input';
import CustomButton from '@/components/@general/CustomButton';
import moment from 'moment';
import CustomDateInput from '@/components/@general/CustomDateInput';
import { COUNTRIES } from '@/countriesList';
import toast from 'react-hot-toast';

const AmendPolicyModal = ({
	isOpen,
	modalCloseHandler,
	policyId,
	policy,
	onSuccess,
}) => {
	const [loading, setLoading] = useState(false);
	const [age, setAge] = useState(
		moment().diff(moment(policy.policyHolderDOB), 'years')
	);
	const [departureDate, setDepartureDate] = useState(
		moment(policy.departureDate).format('YYYY-MM-DD')
	);
	const [dob, setDob] = useState(
		moment(policy.policyHolderDOB).format('YYYY-MM-DD')
	);
	const [returnDate, setReturnDate] = useState(
		moment(policy.returnDate).format('YYYY-MM-DD')
	);
	const [travelDetails, setTravelDetails] = useState({
		gender: policy.policyHolderGender,
		nationality: policy.policyHolderNationality,
		dob: policy.policyHolderDOB,
		passport: policy.policyHolderPassport,
		originCountry: policy.originCountry,
	});
	const onContinue = async () => {
		const today = moment();
		const selectedDate = moment(departureDate);

		if (selectedDate.diff(today, 'days') > 180) {
			toast.error(
				'Departure date must not be more than 180 days from current date'
			);
			return;
		}
		if (moment(returnDate).isBefore(moment(departureDate))) {
			toast.error('Return date must not be before departure date');
			return;
		}

		if (policy?.passengerType === 'CHILDREN' && age > 17) {
			toast.error('Child passenger age must be between 1D-17y');
			return moment().subtract(17, 'years').format('YYYY-MM-DD');
		} else if (policy?.passengerType === 'ADULT' && (age < 18 || age > 75)) {
			toast.error('Adult passenger age must be between 18y-75y');
			return moment().subtract(75, 'years').format('YYYY-MM-DD');
		} else if (policy?.passengerType === 'SENIOR') {
			toast.error('Senior passenger age must be between 76y-80y');
			return moment().subtract(80, 'years').format('YYYY-MM-DD');
		} else if (policy?.passengerType === 'SUPER_SENIOR') {
			toast.error('Super Senior passenger age must be between 81y-85y');
			return moment().subtract(85, 'years').format('YYYY-MM-DD');
		}

		await networkRequest({
			method: 'PATCH',
			url: `policies/${policyId}`,
			body: {
				departureDate,
				returnDate,
				gender: travelDetails.gender,
				nationality: travelDetails.nationality,
				dob,
				passport: travelDetails.passport,
				// originCountry: travelDetails.originCountry,
				agency: policy.agencyId,
				policyHolderFirstName: policy.policyHolderFirstName,
				policyHolderLastName: policy.policyHolderLastName,
			},
			loadingStateSetter: setLoading,
			successMessage: 'Policy amended successfully!',
			onSuccess: () => {
				onSuccess && onSuccess();
				modalCloseHandler();
			},
		});
	};
	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setTravelDetails({ ...travelDetails, [name]: value });
	};

	const handleDOB = (d) => {
		setDob(d);
		const age = moment().diff(moment(d), 'years');
		setAge(age);
		if (policy?.passengerType === 'CHILDREN' && age > 17) {
			toast.error('Child passenger age must be between 1D-17y');
			return moment().subtract(17, 'years').format('YYYY-MM-DD');
		} else if (policy?.passengerType === 'ADULT' && (age < 18 || age > 75)) {
			toast.error('Adult passenger age must be between 18y-75y');
			return moment().subtract(75, 'years').format('YYYY-MM-DD');
		} else if (policy?.passengerType === 'SENIOR') {
			toast.error('Senior passenger age must be between 76y-80y');
			return moment().subtract(80, 'years').format('YYYY-MM-DD');
		} else if (policy?.passengerType === 'SUPER_SENIOR') {
			toast.error('Super Senior passenger age must be between 81y-85y');
			return moment().subtract(85, 'years').format('YYYY-MM-DD');
		}
	};

	const getMinDate = () => {
		if (policy?.passengerType === 'CHILDREN') {
			return moment().subtract(17, 'years').format('YYYY-MM-DD');
		} else if (policy?.passengerType === 'ADULT') {
			return moment().subtract(75, 'years').format('YYYY-MM-DD');
		} else if (policy?.passengerType === 'SENIOR') {
			return moment().subtract(80, 'years').format('YYYY-MM-DD');
		} else if (policy?.passengerType === 'SUPER_SENIOR') {
			return moment().subtract(85, 'years').format('YYYY-MM-DD');
		}
	};

	const handleDepartureChange = (e) => {
		const departure = moment(policy?.departureDate); // Parse the departure date from the event or input
		const returnD = moment(policy?.returnDate); // Parse the return date from the policy
		const duration = returnD.diff(departure, 'days'); // Calculate the duration in days
		// Create a new date by adding the duration to the departure date
		const newReturnDate = moment(e).add(duration, 'days');
		setDepartureDate(e);
		setReturnDate(newReturnDate);
	};

	useEffect(() => {
		setTravelDetails({
			...travelDetails,
			gender: policy.policyHolderGender,
		});
	}, []);
	return (
		<Dialog
			open={isOpen}
			onClose={modalCloseHandler}
			fullWidth
			maxWidth='sm'
		>
			<div className='px-6 py-4 border-b border-gray-200'>
				<h2 className='text-xl font-semibold text-gray-800 mb-0'>
					Amend policy
				</h2>
			</div>
			<div className='row px-4 pt-2'>
				<div className='px-2 col-md-6'>
					<Input
						type='text'
						label='Booking Agent'
						name='bookingAgent'
						value={policy.bookingAgent}
						disabled
					/>
				</div>
				<div className='px-2 col-md-6'>
					<Input
						type='text'
						label='Policy Holder'
						name='policyHolder'
						value={policy.policyHolder}
						// onChange={changeHandler}
						disabled
					/>
				</div>
			</div>
			<div className='row px-4'>
				<div className='px-2 col-md-6'>
					<Input
						type='text'
						label='Policy Holder Email'
						name='policyHodlerEmail'
						value={policy.policyHolderEmail}
						disabled
					/>
				</div>
				<div className='px-2 col-md-6'>
					<Input
						type='text'
						label='Plan'
						name='plan'
						value={policy.plan}
						disabled
					/>
				</div>
			</div>
			{/* <div className='row px-4'>
				<div className='px-2 col-md-6'>
					<Input
						type='text'
						label='Destination Country'
						name='destinationCountry'
						value={policy.destinationCountry}
						disabled
					/>
				</div>
				<div className='px-2 col-md-6'>
					<Input
						type='select'
						label='Origin Country'
						name='originCountry'
						options={COUNTRIES.map((country) => ({
							label: country.name,
							value: country.name,
						}))}
						// infoMsg={
						// 	'Unlimited number changes are allowed for Origin Country for Inbound'
						// }
						value={travelDetails.originCountry}
						onChange={changeHandler}
						disabled={policy.productType === 'OUTBOUND'}
					/>
				</div>
			</div> */}
			<div className='row px-4'>
				<div className='px-2 col-md-6'>
					<Input
						type='select'
						label='Gender'
						name='gender'
						value={travelDetails.gender}
						options={[
							{ label: 'FEMALE', value: 'FEMALE' },
							{ label: 'MALE', value: 'MALE' },
						].map((gender) => ({
							label: gender.label,
							value: gender.label,
						}))}
						infoMsg={'Unlimited number changes are allowed for Gender'}
						onChange={changeHandler}
					/>
				</div>
				<div className='px-2 col-md-6'>
					<Input
						type='select'
						label='Nationality'
						name='nationality'
						value={travelDetails.nationality}
						options={COUNTRIES.map((country) => ({
							label: country.name,
							value: country.name,
						}))}
						infoMsg={'Unlimited number changes are allowed for nationality'}
						onChange={changeHandler}
					/>
				</div>
			</div>
			<div className='row px-4'>
				<div className='px-2 col-md-6'>
					<CustomDateInput
						label='Date of Birth'
						// min={moment().format('YYYY-MM-DD')}
						// max={moment().add(180, 'days').format('YYYY-MM-DD')}
						value={dob}
						min={getMinDate()}
						max={moment().format('YYYY-MM-DD')}
						infoMsg={
							'Unlimited number changes are allowed for DOB in same age band'
						}
						onChange={(d) => handleDOB(d)}
					/>
				</div>
				<div className='px-2 col-md-6'>
					<Input
						type='text'
						label='Passport'
						name='passport'
						infoMsg={'Unlimited number changes are allowed for Passport number'}
						value={travelDetails.passport}
						onChange={changeHandler}
					/>
				</div>
			</div>

			<div className='row px-4 pb-4'>
				<div className='px-2 col-md-6'>
					<CustomDateInput
						label='Departure Date'
						min={moment().format('YYYY-MM-DD')}
						max={moment().add(180, 'days').format('YYYY-MM-DD')}
						value={policy?.departureDate}
						onChange={handleDepartureChange}
						infoMsg={`Departure date is allowed to change only once`}
						disabled={policy.isDepartureAmended}
					/>
				</div>
				<div className='px-2 col-md-6'>
					<CustomDateInput
						label='Return Date'
						min={moment().format('YYYY-MM-DD')}
						max={moment().add(180, 'days').format('YYYY-MM-DD')}
						value={returnDate}
						// onChange={(d) => setReturnDate(d)}
						disabled
					/>
				</div>
			</div>
			<div className='flex justify-end px-6 py-0 border-t border-gray-200 pt-4'>
				<button
					onClick={modalCloseHandler}
					className='px-4 py-2 mr-2 text-sm font-medium text-gray-600 bg-gray-200 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500'
				>
					Cancel
				</button>
				<div className='w-[25%]'>
					<CustomButton
						label='Save'
						type='secondary-thin'
						disabled={
							!departureDate ||
							!moment(departureDate).isBetween(
								moment(moment().subtract(1, 'day').format('YYYY-MM-DD')),
								moment().add(180, 'days')
							) ||
							!travelDetails.passport
						}
						loading={loading}
						onClick={onContinue}
					/>
				</div>
			</div>
		</Dialog>
	);
};

export default AmendPolicyModal;
