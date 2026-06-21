'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import CustomButton from '@/components/@general/CustomButton';
import Loader from '@/components/@general/Loader';
import WholeSellerLayout from '@/layout/WholeSellerLayout';
import networkRequest from '@/utilities/networkRequest';
import { useParams, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import CustomDateInput from '@/components/@general/CustomDateInput';
import Input from '@/components/@general/Input';

import moment from 'moment';

import toast from 'react-hot-toast';

const Agency = () => {
	const params = useParams();
	const url = usePathname();
	const agencyId = params.agencyId;
	const [formState, setFormState] = useState({
		agencyId: '',
		name: '',
		code: '',
		commissionPercentage: '',
		isCreditApplicable: '',
		credit: '',
		status: '',
		balance: '',
		maxBalance: '',
		username: '',
		dob: '',
		// insurer: '',
	});
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [urlState, setUrlState] = useState(url);
	const isCreditApplicable = [
		{ label: 'Yes', value: true },
		{ label: 'No', value: false },
	];
	const status = [
		{ label: 'Activate', value: true },
		{ label: 'De-activate', value: false },
	];
	useEffect(() => {
		const { agency } = networkRequest({
			method: 'GET',
			url: `agencies/single-agency?agencyId=${agencyId}`,
		})
			.then((res) => {
				let agency = res.agency;
				setFormState({
					...formState,
					agencyId: agency.agencyId,
					name: agency.name,
					code: agency.code,
					commissionPercentage: agency.commissionPercentage,
					isCreditApplicable: agency.isCreditApplicable,
					credit: agency.credit,
					status: agency.status,
					dob: agency.superUser.dob,
					balance: agency.balance,
					maxBalance: agency.maxBalance,
					email: agency.superUser.email,
					firstName: agency.superUser.firstName,
					lastName: agency.superUser.lastName,
					isActive: agency.superUser.isActive,
					username: agency.superUser.username,
					// insurer: agency.insurer,
				});
			})
			.catch((err) => {
				console.log(err);
			});
	}, []);
	// const [insurers, setInsurers] = useState([]);

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFormState({ ...formState, [name]: value });
	};

	const changeStatus = () => {
		setFormState({ ...formState, status: !formState?.status });
	};

	const isFormValid = () => {
		if (
			// formState?.isCreditApplicable == '' ||
			(formState?.isCreditApplicable && formState?.credit == 0) ||
			formState?.firstName == '' ||
			formState?.lastName == '' ||
			!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState?.email)
		)
			return false;
		return true;
	};
	useEffect(() => {
		setUrlState(url);
	}, [url]);

	const onSave = async () => {
		if (!isFormValid()) {
			toast.error('Form has invalid data');
			return;
		}
		setLoading(true);
		const { msg } = await networkRequest({
			method: 'PATCH',
			url: `agencies/update-agency`,
			body: {
				name: formState?.name,
				code: formState?.code,
				commissionPercentage: formState?.commissionPercentage,
				isCreditApplicable: formState?.isCreditApplicable,
				credit: parseInt(formState?.credit),
				maxBalance: parseInt(formState?.maxBalance),
				status: formState?.status,
				agencyId: formState?.agencyId,
				user: {
					firstName: formState?.firstName,
					lastName: formState?.lastName,
					dob: formState?.dob,
					email: formState?.email,
				},
			},
		});

		if (msg) {
			toast.success(msg);
			router.back();
		}
		setLoading(false);
	};

	return (
		<WholeSellerLayout>
			<Breadcrumb links={[{ title: 'Agencies', href: '/wholesaler/agency' }]} />
			<Loader renderChildren={formState}>
				<div className='row d-flex justify-content-between mb-5'>
					<div className='col-sm-4'>
						<h2 className='text-4xl font-bold leading-7 text-gray-900'>
							Agency Details
						</h2>
						<p className='mt-2 flex items-center text-sm text-gray-500'>
							Below are all the details for selected agency.
						</p>
					</div>
				</div>
			</Loader>
			<>
				<div className='row'>
					<div className='col-md-6'>
						<Input
							name='name'
							type='text'
							label='Agency name'
							placeholder={formState?.name}
							value={formState?.name}
							disabled={true}
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='code'
							type='text'
							label='Agency code'
							placeholder={formState?.code}
							value={formState?.code}
							disabled={true}
						/>
					</div>

					<div className='col-md-6'>
						<Input
							name='commissionPercentage'
							type='number'
							label='Discount Percentage'
							placeholder={formState?.commissionPercentage}
							value={formState?.commissionPercentage}
							disabled={true}
						/>
					</div>

					<div className='col-md-6'>
						<Input
							name='insurer'
							type='input'
							label='Insurer'
							value='Insurance House UAE'
							onChange={changeHandler}
							disabled={true}
						/>
					</div>
					<div className='col-md-6 py-2'>
						<label className='inline-flex items-center cursor-pointer'>
							<input
								type='checkbox'
								// value=''
								className='sr-only peer'
								name='status'
								checked={formState?.status}
								onChange={changeStatus}
							/>
							<div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4  rounded-full peer dark:bg-gray-300 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-orange-600 peer-checked:bg-orange-500"></div>
							<span className='ms-3 text-sm font-medium'>
								{formState?.status ? 'Active' : 'De-activated'}
							</span>
						</label>
						{/* <div className='form-check form-switch'>
							<input
								className='form-check-input text-orange-400'
								type='checkbox'
								role='switch'
								id='status'
								name='status'
								checked={formState?.status}
								onChange={changeStatus}
							/>
							<label
								className='form-check-label'
								htmlFor='status'
							>
								Is Active
							</label>
						</div> */}
					</div>
					{formState?.isCreditApplicable ? (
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
									disabled={true}
								/>
							</div>
							{formState?.isCreditApplicable == true && (
								<div className='col-md-6'>
									<Input
										name='credit'
										type='number'
										label='Credit'
										placeholder={formState?.credit}
										value={formState?.credit}
										onChange={changeHandler}
										// allowNumbers={false}
										regex='^-?\d+(\.\d+)?$'
										disabled={true}
									/>
								</div>
							)}
						</div>
					) : (
						<div className='row'>
							<div className='col-md-6'>
								<Input
									name='balance'
									type='number'
									label='Current Balance'
									placeholder={formState?.balance}
									value={formState?.balance}
									// onChange={changeHandler}
									// allowNumbers={false}
									regex='^-?\d+(\.\d+)?$'
									disabled={true}
								/>
							</div>
							<div className='col-md-6'>
								<Input
									name='maxBalance'
									type='number'
									label='Max Balance Allowed'
									placeholder={formState?.maxBalance}
									value={formState?.maxBalance}
									onChange={changeHandler}
									// allowNumbers={false}
									regex='^-?\d+(\.\d+)?$'
									// disabled={true}
								/>
							</div>
						</div>
					)}

					<div className='row d-flex justify-content-between mb-5'>
						<div className='col-sm-4'>
							<h2 className='text-4xl font-bold leading-7 text-gray-900'>
								Super User Details
							</h2>
							<p className='mt-2 flex items-center text-sm text-gray-500'>
								Below are all the details of super user for selected agency.
							</p>
						</div>
					</div>
					<div className='row'>
						<div className='col-md-6'>
							<Input
								name='superUserId'
								type='text'
								label='Super User Id'
								placeholder={formState?.username}
								value={formState?.username}
								disabled={true}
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
								name='email'
								type='email'
								label='Super User Email'
								placeholder={formState?.email}
								value={formState?.email}
								onChange={changeHandler}
								required
							/>
						</div>
						<div className='col-md-6'>
							<CustomDateInput
								name='dob'
								label='Date of Birth'
								value={formState?.dob}
								max={moment().format('YYYY-MM-DD')}
								onChange={(e) =>
									changeHandler({
										target: { name: 'dob', value: e },
									})
								}
								clearable
								required
							/>
						</div>
						{/* <div className='col-md-6'>
							<CustomDateInput
								name='dob'
								label='Date of Birth'
								value={formState?.dob}
								max={moment().format('YYYY-MM-DD')}
								onChange={(e) => setDate({ ...date, dob: e })}
								clearable
							/>
						</div> */}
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
		</WholeSellerLayout>
	);
};

export default Agency;
