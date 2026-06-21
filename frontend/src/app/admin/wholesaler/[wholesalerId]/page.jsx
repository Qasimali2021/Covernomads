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
import CVNAdminLayout from '@/layout/CVNAdminLayout';

const Wholesaler = () => {
	const params = useParams();
	const url = usePathname();
	const wholesalerId = params.wholesalerId;

	const [formState, setFormState] = useState({
		wholesellerId: '',
		wholesellerAdminId: '',
		name: '',
		firstName: '',
		lastName: '',
		email: '',
		username: '',
		isActive: '',
		code: '',
		isCreditApplicable: '',
		credit: 0,
		fixedCommision: 0,
		balance: 0,
		maxBalance: 0,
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
		const { wholeseller, wholesellerAdmin } = networkRequest({
			method: 'GET',
			url: `wholesellers/single-adminwholeseller?wholesellerAdminId=${wholesalerId}`,
		})
			.then((res) => {
				let wholeseller = res.wholeseller;
				let wholesellerAdmin = res.wholesellerAdmin;
				setFormState({
					...formState,
					wholesellerId: wholesellerAdmin.wholeseller,
					wholesellerAdminId: wholesellerAdmin.wholesellerAdminId,
					username: wholesellerAdmin.username,
					firstName: wholesellerAdmin.firstName,
					lastName: wholesellerAdmin.lastName,
					email: wholesellerAdmin.email,
					isActive: wholesellerAdmin.isActive,
					name: wholeseller.name,
					isCreditApplicable: wholeseller.isCreditApplicable,
					credit: wholeseller.credit,
					balance: wholeseller.balance,
					maxBalance: wholeseller.maxBalance,
					fixedCommision: wholeseller.fixedCommission,
					code: wholeseller.code,
					name: wholeseller.name,
					// code: wholesaler.code,
					// commissionPercentage: wholesaler.commissionPercentage,
					// status: wholesaler.status,
					// dob: wholesaler.dob,
					// balance: wholesaler.balance,
					// maxBalance: wholesaler.maxBalance,
					// email: wholesaler.email,
					// firstName: wholesaler.superUser.firstName,
					// lastName: wholesaler.lastName,
					// isActive: wholesaler.isActive,
					// username: wholesaler.username,
					// insurer: wholesaler.insurer,
				});
			})
			.catch((err) => {
				console.log(err);
			});
	}, []);

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFormState({ ...formState, [name]: value });
	};

	const changeStatus = () => {
		setFormState({ ...formState, isActive: !formState?.isActive });
	};

	const isFormValid = () => {
		if (formState?.firstName == '' || formState?.lastName == '') return false;
		return true;
	};
	useEffect(() => {
		setUrlState(url);
	}, [url]);

	const onSave = async () => {
		setLoading(true);
		const { msg } = await networkRequest({
			method: 'PATCH',
			url: `wholesellers/update-profile`,
			body: {
				firstName: formState?.firstName,
				lastName: formState?.lastName,
				email: formState?.email,
				name: formState?.name,
				// commissionPercentage: formState?.commissionPercentage,
				// isCreditApplicable: formState?.isCreditApplicable,
				// credit: parseInt(formState?.credit),
				// maxBalance: parseInt(formState?.maxBalance),
				// status: formState?.status,
				wholesellerAdminId: formState?.wholesellerAdminId,
				wholesellerId: formState?.wholesellerId,

				// wholeseller: {
				// 	name: formState?.name,

				// 	// lastName: formState?.lastName,
				// 	// dob: formState?.dob,
				// 	// email: formState?.email,
				// },
			},
		});

		if (msg) {
			toast.success(msg);
			router.back();
		}
		setLoading(false);
	};

	return (
		<CVNAdminLayout>
			<Breadcrumb links={[{ title: 'Agencies', href: '/admin/agency' }]} />
			<Loader renderChildren={formState}>
				<div className='row d-flex justify-content-between mb-5'>
					<div className='col-sm-4'>
						<h2 className='text-4xl font-bold leading-7 text-gray-900'>
							Wholesaler Details
						</h2>
						<p className='mt-2 flex items-center text-sm text-gray-500'>
							Below are all the details for selected wholesaler.
						</p>
					</div>
				</div>
			</Loader>
			<>
				<div className='row'>
					<div className='col-md-6'>
						<Input
							name='username'
							type='text'
							label='username'
							placeholder={formState?.username}
							value={formState?.username}
							disabled={true}
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='email'
							type='text'
							label='Email'
							placeholder={formState?.email}
							value={formState?.email}
							onChange={changeHandler}
							// disabled={true}
						/>
					</div>

					<div className='col-md-6'>
						<Input
							name='firstName'
							type='input'
							label='First Name'
							placeholder={formState?.firstName}
							value={formState?.firstName}
							onChange={changeHandler}
						/>
					</div>

					<div className='col-md-6'>
						<Input
							name='lastName'
							type='input'
							label='lastName'
							placeholder={formState?.lastName}
							value={formState?.lastName}
							onChange={changeHandler}
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='name'
							type='input'
							label='name'
							placeholder={formState?.name}
							value={formState?.name}
							onChange={changeHandler}
							// disabled={true}
						/>
					</div>

					<div className='col-md-6'>
						<Input
							name='code'
							type='input'
							label='Code'
							placeholder={formState?.code}
							value={formState?.code}
							// onChange={changeHandler}
							disabled={true}
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='fixedCommision'
							type='input'
							label='Discount Percentage'
							placeholder={formState?.fixedCommision}
							value={formState?.fixedCommision}
							// onChange={changeHandler}
							disabled={true}
						/>
					</div>

					<div className='col-md-6 py-4'>
						<label className='inline-flex items-center cursor-pointer'>
							<input
								type='checkbox'
								// value=''
								className='sr-only peer'
								name='status'
								checked={formState?.isActive}
								onChange={changeStatus}
							/>
							<div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4  rounded-full peer dark:bg-gray-300 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-orange-600 peer-checked:bg-orange-500"></div>
							<span className='ms-3 text-sm font-medium'>
								{formState?.isActive ? 'Active' : 'De-activated'}
							</span>
						</label>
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
									disabled={true}
								/>
							</div>
						</div>
					)}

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

export default Wholesaler;
