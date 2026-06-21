import CustomButton from '@/components/@general/CustomButton';
import React, { useEffect, useState } from 'react';
import { IconButton } from '@mui/material';
import generateRandomString from '@/utilities/generateRandomString';
import Input from '../@general/Input';
import Select from 'react-select';
import { COUNTRIES, ORIGINAL_COUNTRIES } from '@/countriesList';
import { cloneDeep } from 'lodash';
import PolicySummary from './PolicySummary';
import moment from 'moment';
import CustomDateInput from '../@general/CustomDateInput';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import validateGroupListData from '@/@helpers/validateGroupListData';

const PassengerInfo = ({
	travelDetails,
	numOfPax,
	selectedPolicy,
	passengerInfo,
	setPassengerInfo,
	nextStep,
	prevStep,
}) => {
	const [passengersData, setPassengersData] = useState([]);

	useEffect(() => {
		if (!numOfPax || passengerInfo.length > 0) return;
		const defaultValues = {
			firstName: '',
			lastName: '',
			gender: 'MALE',
			nationality: '',
			dob: '2000-01-01',
			passportNumber: '',
			// countryOfResidence: { label: 'United Arab Emirates | ARE', value: 'ARE' },
			countryOfResidence: { label: 'Country of Departure | DEP', value: 'ARE' },
			email: '',
			mobileNumber: '',
		};
		const superSeniors = Array.from(
			{ length: numOfPax.superSeniors },
			(v, i) => {
				return {
					id: generateRandomString(10),
					type: 'super senior',
					title: `Senior Plus ${i + 1}`,
					...defaultValues,
				};
			}
		);
		const seniors = Array.from({ length: numOfPax.seniors }, (v, i) => {
			return {
				id: generateRandomString(10),
				type: 'senior',
				title: `Senior ${i + 1}`,
				...defaultValues,
			};
		});
		const adults = Array.from({ length: numOfPax.adults }, (v, i) => {
			return {
				id: generateRandomString(10),
				type: 'adult',
				title: `Adult ${i + 1}`,
				...defaultValues,
			};
		});
		const children = Array.from({ length: numOfPax.children }, (v, i) => {
			return {
				id: generateRandomString(10),
				type: 'child',
				title: `Child ${i + 1}`,
				...defaultValues,
			};
		});
		setPassengerInfo([...superSeniors, ...seniors, ...adults, ...children]);
	}, [numOfPax, passengerInfo]);

	const isDataValid = () => {
		for (let passenger of passengerInfo) {
			const todaysDate = moment().format('YYYY-MM-DD');
			const age = moment(todaysDate).diff(moment(passenger.dob), 'years');
			if (
				passenger.firstName == '' ||
				passenger.lastName == '' ||
				passenger.gender == '' ||
				passenger.nationality == '' ||
				passenger.dob == '' ||
				age > 85 ||
				age < 0 ||
				passenger.passportNumber == '' ||
				passenger.countryOfResidence == '' ||
				passenger.email == '' ||
				!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(passenger.email)
			)
				return false;
		}
		return true;
	};

	const validateForm = () => {
		const alNumRegex = /^(?=.*[a-zA-Z])(?=.*[0-9])[a-zA-Z0-9]+$/;
		for (let passenger of passengerInfo) {
			const todaysDate = moment().format('YYYY-MM-DD');
			const age = moment(todaysDate).diff(moment(passenger.dob), 'years');
			const passengerType = passenger?.type?.toUpperCase();
			if (passengerType === 'CHILD' && age > 17) {
				toast.error('Child passenger age must be between 1D-17y');
				return false;
			}
			if (passengerType === 'ADULT' && (age < 18 || age > 75)) {
				toast.error('Adult passenger age must be between 18y-75y');
				return false;
			}
			if (passengerType === 'SENIOR' && (age < 76 || age > 80)) {
				toast.error('Senior passenger age must be between 76y-80y');
				return false;
			}
			if (passengerType === 'SUPER SENIOR' && (age < 81 || age > 85)) {
				toast.error('Super Senior passenger age must be between 81y-85y');
				return false;
			}
		}
		return true;
	};

	const changeHandler = (id, e) => {
		const { name, value } = e?.target;
		const clonedPassengerInfo = cloneDeep(passengerInfo);
		const foundPassenger = clonedPassengerInfo?.find(
			(passenger) => passenger?.id == id
		);
		foundPassenger[name] = value;
		setPassengerInfo(clonedPassengerInfo);
	};

	const onNext = () => {
		if (validateForm()) nextStep();
	};

	const copyEmail = (email) => {
		const clonedPassengerInfo = cloneDeep(passengerInfo);
		clonedPassengerInfo?.map((passenger) => (passenger.email = email));
		setPassengerInfo(clonedPassengerInfo);
		toast.success('Email applied to all passengers');
	};
	const onGroupFileUpload = () => {
		const file = event.target.files[0];
		const reader = new FileReader();
		reader.onload = (event) => {
			const data = new Uint8Array(event.target.result);
			const workbook = XLSX.read(data, { type: 'array' });
			const sheetName = workbook.SheetNames[0];
			const worksheet = workbook.Sheets[sheetName];
			const json = XLSX.utils.sheet_to_json(worksheet);
			const isValid = validateGroupListData(json);
			setPassengersData(json);
			console.log(json);
			console.log(isValid);
			if (isValid) populateGroupData(json);
		};
		reader.readAsArrayBuffer(file);
	};

	const populateGroupData = (data) => {
		const clonedPassengerInfo = cloneDeep(passengerInfo);
		let passengerPtr = 0;
		for (let passengerRow of data) {
			if (passengerPtr >= clonedPassengerInfo.length) break;
			const foundNationality = ORIGINAL_COUNTRIES.find(
				(country) => country.name === passengerRow['Nationality']
			);
			const currentPassenger = clonedPassengerInfo?.find(
				(passenger) =>
					passenger?.type?.toUpperCase() == passengerRow['Type'] &&
					passenger?.firstName == ''
			);
			if (!currentPassenger) continue;
			currentPassenger.firstName = passengerRow['First Name'];
			currentPassenger.lastName = passengerRow['Last Name'];
			currentPassenger.gender =
				passengerRow['Gender'] === 'M' ? 'MALE' : 'FEMALE';
			currentPassenger.nationality = {
				label: `${foundNationality.name} | ${foundNationality.code}`,
				value: foundNationality.code,
			};

			currentPassenger.dob = moment(
				passengerRow['Date of Birth'],
				[
					'DD/MM/YYYY',
					'D/M/YYYY',
					'DD/M/YYYY',
					'D/MM/YYYY',
					'D/M/YY',
					'MM/DD/YY',
					'M/DD/YY',
					'M/D/YY',
				],
				true
			).format('YYYY-MM-DD');
			currentPassenger.passportNumber = passengerRow['Passport No'];
			currentPassenger.email = passengerRow['Email'];
			passengerPtr++;
		}
		setPassengerInfo(clonedPassengerInfo);
	};

	console.log(passengerInfo);

	return (
		<React.Fragment>
			<div className='flex items-center mb-2'>
				<IconButton
					sx={{ marginRight: '15px' }}
					onClick={prevStep}
				>
					<i className='fas fa-arrow-left'></i>
				</IconButton>
				<h2 className='text-4xl font-bold leading-7 text-gray-900'>
					Traveller Information
				</h2>
			</div>
			{passengerInfo?.length >= 3 && (
				<div>
					<p className='mt-2 mb-2 flex items-center text-sm text-gray-500'>
						Upload a excel file with the passengers information for bulk filling
						the form.
					</p>
					<input
						type='file'
						accept='.xlsx'
						onChange={onGroupFileUpload}
					/>
					<div className='mt-2'>
						<a
							className='underline text-blue-500'
							href='https://storage.googleapis.com/fresh-base-423317-d9.appspot.com/Sample%20Group%20List.xlsx'
							target='__blank'
						>
							Download sample file
						</a>
					</div>
				</div>
			)}

			<div className='row g-5 mt-5'>
				{/* {passengersData?.length > 0 ? null : ( */}
				<div className='col-md-8 mt-0'>
					{passengerInfo?.map((passenger) => {
						return (
							<div className='row'>
								<h3 className='text-3xl font-bold leading-7 text-gray-900 mb-4'>
									{passenger?.title}
								</h3>
								<div className='col-md-6'>
									<Input
										name='firstName'
										label='First name'
										placeholder='John'
										value={passenger?.firstName}
										onChange={(e) => changeHandler(passenger?.id, e)}
										regex='^[A-Za-z]+(\s+[A-Za-z]+)*$'
										maxLength={30}
										required
									/>
								</div>
								<div className='col-md-6'>
									<Input
										name='lastName'
										label='Last name'
										placeholder='Doe'
										value={passenger?.lastName}
										onChange={(e) => changeHandler(passenger?.id, e)}
										regex='^[A-Za-z]+(\s+[A-Za-z]+)*$'
										maxLength={30}
										required
									/>
								</div>
								<div className='col-md-6'>
									<Input
										name='gender'
										type='select'
										label='Gender'
										options={[
											{
												label: 'Male',
												value: 'MALE',
											},
											{
												label: 'Female',
												value: 'FEMALE',
											},
										]}
										placeholder='Select a gender'
										value={passenger?.gender}
										onChange={(e) => changeHandler(passenger?.id, e)}
										required
									/>
								</div>
								<div className='col-md-6 mb-4'>
									<label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
										Nationality
										<span className='text-red-500 text-[16px] ml-2'>*</span>
									</label>
									<Select
										classNamePrefix='react-select-container'
										options={COUNTRIES.filter((country) => {
											return ![
												'SCH',
												'Worldwide EXCL - USA, CAN',
												'Worldwide',
											].includes(country.code);
										}).map((country) => ({
											label: `${country.name} | ${country.code}`,
											value: country.code,
										}))}
										value={passenger?.nationality}
										onChange={(e) =>
											changeHandler(passenger?.id, {
												target: { name: 'nationality', value: e },
											})
										}
									/>
								</div>
								<div className='col-md-6'>
									<CustomDateInput
										label='Date of Birth'
										sublabel='DD/MM/YYYY'
										min={moment().subtract(86, 'years').format('YYYY-MM-DD')}
										max={moment().format('YYYY-MM-DD')}
										value={passenger.dob}
										onChange={(e) =>
											changeHandler(passenger?.id, {
												target: { name: 'dob', value: e },
											})
										}
										required
									/>
								</div>

								{/* <div className='col-md-6'>
										<Input
											name='mobileNumber'
											label='Mobile No.'
											value={passenger?.mobileNumber}
											onChange={(e) => changeHandler(passenger?.id, e)}
											regex='^[\d+-]+$'
											maxLength={15}
										/>
									</div> */}
								<div className='col-md-12'>
									<Input
										name='passportNumber'
										label='Passport No.'
										value={passenger?.passportNumber}
										onChange={(e) => changeHandler(passenger?.id, e)}
										required
										regex='^[A-Za-z0-9]+$'
										maxLength={15}
									/>
								</div>
								<div className='col-md-6 mb-4'>
									<label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
										Country of residence
										<span className='text-red-500 text-[16px] ml-2'>*</span>
									</label>
									<Select
										classNamePrefix='react-select-container'
										options={COUNTRIES.map((country) => {
											return {
												label: `${country.name} | ${country.code}`,
												value: country.code,
											};
										})}
										isDisabled={!travelDetails.isInbound}
										value={passenger?.countryOfResidence}
										onChange={(e) =>
											changeHandler(passenger?.id, {
												target: { name: 'countryOfResidence', value: e },
											})
										}
									/>
								</div>
								{/* <div className='col-md-6'> */}
								{/* <label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
										City of residence
									</label>
									<Select
										classNamePrefix='react-select-container'
										options={[
											'Dubai',
											'Sharjah',
											'Fujairah',
											'Ajman',
											'Ras Al Khaimah',
											'AbuDhabi',
										].map((city) => {
											return {
												label: city,
												value: city,
											};
										})}
										value={passenger?.cityOfResidence}
										onChange={(e) =>
											changeHandler(passenger?.id, {
												target: { name: 'cityOfResidence', value: e },
											})
										}
									/> */}
								{/* <Input
											name='cityOfResidence'
											label='City of departure'
											value={passenger?.cityOfResidence}
											onChange={(e) => changeHandler(passenger?.id, e)}
											maxLength={30}
										/> */}
								{/* </div> */}
								<div className='col-md-12'>
									<Input
										name='email'
										label='Passenger email'
										sublabel="Insert client's email only if you have collected the premium"
										placeholder='johndoe@gmail.com'
										value={passenger?.email}
										onChange={(e) => changeHandler(passenger?.id, e)}
										required
									/>
									{passengerInfo?.length > 1 && (
										<p
											onClick={() => copyEmail(passenger?.email)}
											className='text-right underline text-gray-500 text-[14px] cursor-pointer'
										>
											Apply this email to all passengers
										</p>
									)}
								</div>
								<hr class='border-t border-gray-400 mb-4 mt-3' />
							</div>
						);
					})}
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
							label='Continue'
							iconClass='fa-arrow-right'
							iconPosition='end'
							onClick={onNext}
							disabled={!isDataValid()}
						/>
					</div>
				</div>
			</div>
		</React.Fragment>
	);
};

export default PassengerInfo;
