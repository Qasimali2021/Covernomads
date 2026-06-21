'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import CustomButton from '@/components/@general/CustomButton';
import CustomDateInput from '@/components/@general/CustomDateInput';
import Input from '@/components/@general/Input';
import WholeSellerLayout from '@/layout/WholeSellerLayout';
import { agencyCredentialsModal } from '@/redux/actions/modal.actions';
import networkRequest from '@/utilities/networkRequest';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

const steps = {
	1: {
		number: 1,
		desc: 'Create Agency',
	},
	2: {
		number: 2,
		desc: 'Agency',
	},
};

const CreateUser = () => {
	const dispatch = useDispatch();
	const router = useRouter();
	const [currentStep, setCurrentStep] = useState(steps[1]);

	const nextStep = () => {
		setCurrentStep(steps[currentStep.number + 1]);
	};

	const prevStep = () => {
		setCurrentStep(steps[currentStep.number - 1]);
	};

	const [formState, setFormState] = useState({
		name: '',
		code: '',
		commissionPercentage: 0,
		isCreditApplicable: '',
		credit: 0,
		email: '',
		firstName: '',
		lastName: '',
		insurer: '',
		status: true,
	});
	const [loading, setLoading] = useState(false);
	const [insurers, setInsurers] = useState([]);
	const [date, setDate] = useState({
		dob: moment().format('2001-01-01'),
	});
	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFormState({ ...formState, [name]: value });
	};

	const isFormValid = () => {
		if (
			formState?.name == '' ||
			formState?.code == '' ||
			formState?.commissionPercentage == 0 ||
			formState?.isCreditApplicable == '' ||
			formState?.firstName == '' ||
			formState?.lastName == '' ||
			date?.dob == '' ||
			(formState?.isCreditApplicable === 'true' && formState?.credit == 0) ||
			formState?.email == '' ||
			!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState?.email)
		)
			return false;
		return true;
	};

	const getAllInsurers = async () => {
		const insurers = await networkRequest({
			method: 'GET',
			url: 'insurers/get-insurers',
		})
			.then((res) => {
				setInsurers(res);
			})
			.catch((err) => {
				console.log(err);
			});
	};
	useEffect(() => {
		getAllInsurers();
	}, []);

	const onSave = async () => {
		const { user } = await networkRequest({
			method: 'POST',
			url: 'agencies',
			body: {
				name: formState?.name,
				code: formState?.code,
				commissionPercentage: parseInt(formState?.commissionPercentage),
				isCreditApplicable: formState?.isCreditApplicable,
				credit: parseInt(formState?.credit),
				email: formState?.email,
				dob: date?.dob,
				firstName: formState?.firstName,
				lastName: formState?.lastName,
				status: formState?.status,
				insurerId:
					formState?.insurer === '' ? insurers[0]?._id : formState?.insurer,
			},
			loadingStateSetter: setLoading,
			successMessage: 'Agency created.',
		});
		if (user) {
			dispatch(agencyCredentialsModal({ isOpen: true, user: user }));
			router.push('/whole-seller/agency');
		}
		// if (user) {
		// 	dispatch(wholeSellersModal({ isOpen: true, user: user }));
		// 	router.push('/whole-seller/agency');
		// }
		// nextStep();
	};

	const isCreditApplicable = [
		{ label: 'Yes', value: true },
		{ label: 'No', value: false },
	];

	useEffect(() => {
		if (formState?.isCreditApplicable === '') {
			formState.isCreditApplicable = 'true';
		}
	}, []);
	return (
		<WholeSellerLayout>
			<Breadcrumb
				links={[
					{ title: 'Dashboard', href: '/whole-seller/dashboard' },
					{ title: 'Agencies', href: '/whole-seller/agency' },
					{ title: 'Create Agency', href: '/whole-seller/agency/create' },
					{
						title: `Step ${currentStep.number} of 1: ${currentStep.desc}`,
						href: '/issue-policy',
					},
				]}
			/>
			<>
				<h2 className='text-4xl font-bold leading-7 text-gray-900'>
					Create Agency
				</h2>
				<div className='flex justify-between'></div>
				<p className='mt-2 mb-5 flex items-center text-sm text-gray-500'>
					Create a new agency.
				</p>
				<div className='row'>
					<div className='col-md-6'>
						<Input
							name='name'
							type='text'
							label='Agency name'
							placeholder='John'
							value={formState?.name}
							onChange={changeHandler}
							allowNumbers={false}
							regex='^([A-Za-z]+ ?)*[A-Za-z]+$'
							required
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='code'
							type='text'
							label='Agency code'
							placeholder='123'
							value={formState?.code}
							onChange={changeHandler}
							maxLength={4}
							// allowNumbers={false}
							regex='^[A-Za-z0-9]*$'
							required
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='firstName'
							type='text'
							label='Super User First Name'
							placeholder='John'
							value={formState?.firstName}
							onChange={changeHandler}
							allowNumbers={false}
							regex='^[A-Za-z]+ ?[A-Za-z]*$'
							required
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='lastName'
							type='text'
							label='Super User Last Name'
							placeholder='Doe'
							value={formState?.lastName}
							onChange={changeHandler}
							allowNumbers={false}
							regex='^[A-Za-z]+ ?[A-Za-z]*$'
							required
						/>
					</div>

					<div className='col-md-6'>
						<Input
							name='commissionPercentage'
							type='number'
							label='Discount Percentage'
							placeholder='10%'
							value={formState?.commissionPercentage}
							onChange={changeHandler}
							required
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='email'
							type='email'
							label='Super User Email'
							placeholder='john@gmail.com'
							value={formState?.email}
							onChange={changeHandler}
							required
						/>
					</div>
					<div className='col-md-6'>
						<CustomDateInput
							name='dob'
							label='Date of Birth'
							value={date.dob}
							max={moment().format('YYYY-MM-DD')}
							onChange={(e) => setDate({ ...date, dob: e })}
							clearable
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='insurer'
							type='select'
							label='Insurer'
							options={
								insurers?.map(
									(insurer) =>
										insurer.code === 'IHO' && {
											label: insurer.name.split('-')[0],
											value: insurer._id,
										}
								) || []
							}
							value={
								insurers?.filter((insurer) => insurer.code === 'IHO') || []
							}
							onChange={changeHandler}
							required
						/>
					</div>
					<div className='row'>
						<div className='col-md-6'>
							<Input
								name='isCreditApplicable'
								type='select'
								label='Is Credit Applicable'
								options={
									isCreditApplicable?.map((item) => ({
										label: item.label,
										value: item.value,
									})) || []
								}
								value={
									formState?.isCreditApplicable === ''
										? isCreditApplicable?.[0]?.label
										: formState?.isCreditApplicable
								}
								onChange={changeHandler}
								required
							/>
						</div>
						{formState?.isCreditApplicable == 'true' && (
							<div className='col-md-6'>
								<Input
									name='credit'
									type='number'
									label='Credit'
									placeholder='20 AED'
									value={formState?.credit}
									onChange={changeHandler}
									// allowNumbers={false}
									// regex='^-?\d+(\.\d+)?$'
									required
								/>
							</div>
						)}
					</div>
					{/* <div className='justify-content-center align-items-center '> */}
					<div className='col-md-4 pt-[26px]'>
						<CustomButton
							label='Save'
							onClick={onSave}
							loading={loading}
							disabled={!isFormValid()}
						/>
					</div>
					{/* </div> */}
				</div>
			</>
		</WholeSellerLayout>
	);
};

export default CreateUser;
