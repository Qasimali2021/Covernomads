'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import CustomButton from '@/components/@general/CustomButton';
import CustomDateInput from '@/components/@general/CustomDateInput';
import Input from '@/components/@general/Input';
import CVNAdminLayout from '@/layout/CVNAdminLayout';
import { agencyCredentialsModal } from '@/redux/actions/modal.actions';
import networkRequest from '@/utilities/networkRequest';
import moment from 'moment';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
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
	const [wholesalers, setWholesalers] = useState([]);
	
	// following formState have one extra balance field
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
		balance: 0,
		maxBalance: 500,
		wholesellerId: '',
	});

	const [loading, setLoading] = useState(false);
	const [insurers, setInsurers] = useState([]);
	const [wholeseller, setWholeseller] = useState({});
	const [date, setDate] = useState({
		dob: moment().format('2001-01-01'),
	});
	const url = usePathname();
	const [urlState, setUrlState] = useState(url);

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFormState({ ...formState, [name]: value });
	};

	const isFormValid = () => {
		if (
			formState?.name == '' ||
			formState?.code == '' ||
			formState?.commissionPercentage == 0 ||
			formState?.firstName == '' ||
			formState?.lastName == '' ||
			// formState?.balance == '' ||
			formState?.maxBalance == '' ||
			date?.dob == '' ||
			(formState?.isCreditApplicable === 'true' && formState?.credit == 0) ||
			formState?.email == '' ||
			!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState?.email)
		)
			return false;
		return true;
	};

	useEffect(() => {
		setUrlState(url);
	}, [url]);

	// const getWholeSellerForCredit = async () => {
	// 	const user = JSON.parse(localStorage.getItem('currentUser'));

	// 	const { wholeseller } = await networkRequest({
	// 		method: 'GET',
	// 		url: `wholesellers/single-wholeseller?wholesellerId=${user?.user?.wholesellerId}`,
	// 	});
	// 	setWholeseller(wholeseller);
	// };

	// useEffect(() => {
	// 	getWholeSellerForCredit();
	// }, []);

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
		getWholesalers();
	}, []);

	const onSave = async () => {
		await networkRequest({
			method: 'POST',
			url: 'agencies',
			body: {
				name: formState?.name,
				code: formState?.code,
				commissionPercentage: parseInt(formState?.commissionPercentage),
				isCreditApplicable: formState?.isCreditApplicable,
				credit: parseInt(formState?.credit),
				// balance: parseInt(formState?.balance),
				wholesalerId: formState?.wholesaler,
				maxBalance: parseInt(formState?.maxBalance),
				// ...(!formState?.isCreditApplicable && {
				// 	balance: parseInt(formState?.balance),
				// }),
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
		})
			.then(async (res) => {
				if (res.user) {
					dispatch(agencyCredentialsModal({ isOpen: true, user: res.user }));
					router.push('/admin/agency');
				}
			})
			.catch((err) => {
				console.log(err);
				toast.error('Something went wrong');
			});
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
	const getWholesalers = async () => {
		const { wholesellers } = await networkRequest({
			method: 'GET',
			url: 'cvn-admins/wholesellers',
		});
		setWholesalers(wholesellers);
	};
	return (
		<CVNAdminLayout>
			<Breadcrumb
				links={[
					{ title: 'Dashboard', href: '/wholesaler/dashboard' },
					{ title: 'Agencies', href: '/wholesaler/agency' },
					{ title: 'Create Agency', href: '/wholesaler/agency/create' },
					{
						title: `Step ${currentStep.number} of 1: ${currentStep.desc}`,
						href: '/wholesaler/agency/create',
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
					<div className='col-md-4'>
						<Input
							name='wholesaler'
							type='select'
							label='Select Wholesaler'
							placeholder='Select any'
							options={[
								{ label: 'Select All', value: 'all' },
								...(wholesalers?.map((wholesaler) => ({
									label: wholesaler.name,
									value: wholesaler._id,
								})) || []),
							]}
							value={formState?.wholesaler}
							onChange={changeHandler}
						/>
					</div>
				</div>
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
							infoMsg='Name based on trade license'
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='code'
							type='text'
							label='Agency code'
							placeholder='XYZ1'
							value={formState?.code}
							onChange={changeHandler}
							maxLength={4}
							// allowNumbers={false}
							regex='^[A-Za-z0-9]*$'
							required
							infoMsg='4 digit code of your choice'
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
							regex='^([A-Za-z]+ ?)*[A-Za-z]+$'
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
							regex='^([A-Za-z]+ ?)*[A-Za-z]+$'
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
							infoMsg='This email will be used for password change.'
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
								insurers?.length > 0
									? [
											{
												label: insurers[0].name.split('-')[0],
												value: insurers[0]._id,
											},
									  ]
									: []
							}
							value={
								formState?.insurer === ''
									? insurers?.[0]?._id
									: formState?.insurer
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
								options={isCreditApplicable?.slice(1).map((item) => ({
									label: item.label,
									value: item.value,
								}))}
								value={(formState.isCreditApplicable = false)}
								onChange={changeHandler}
								disabled
								required
							/>
						</div>
						<div className='col-md-6'>
							<Input
								name='maxBalance'
								type='number'
								label='Maximum Balance Allowed (AED)'
								placeholder='20 AED'
								value={formState?.maxBalance}
								onChange={changeHandler}
								regex='^-?\d+(\.\d+)?$'
								required
							/>
						</div>
					</div>
					<div className='col-md-4 pt-[26px]'>
						<CustomButton
							label='Save'
							onClick={onSave}
							loading={loading}
							disabled={!isFormValid()}
						/>
					</div>
				</div>
			</>
		</CVNAdminLayout>
	);
};

export default CreateUser;
