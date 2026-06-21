import React, { useState } from 'react';
import CustomButton from '@/components/@general/CustomButton';
import Input from '@/components/@general/Input';
import networkRequest from '@/utilities/networkRequest';
import { IS_ACTIVE } from '@/exports';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { agencyCredentialsModal } from '@/redux/actions/modal.actions';

const CreateWholeSeller = () => {
	const router = useRouter();
	const dispatch = useDispatch();
	const [formState, setFormState] = useState({
		name: '',
		code: '',
		fixedCommision: 0,
		email: '',
		username: '',
		firstName: '',
		lastName: '',
		password: '',
		isCreditApplicable: false,
		credit: 0,
		balance: 0,
		maxBalance: 0,
		isActive: true,
	});
	const [loading, setLoading] = useState(false);
	console.log(formState);

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFormState({ ...formState, [name]: value });
	};

	const isFormValid = () => {
		if (
			formState?.isCreditApplicable === true ||
			formState?.isCreditApplicable === 'true'
		) {
			if (formState?.credit == '' || formState?.credit === 0) {
				return false;
			}
		}
		if (
			formState?.name == '' ||
			formState?.code == '' ||
			formState?.fixedCommision == 0 ||
			formState?.firstName == '' ||
			formState?.lastName == '' ||
			formState?.username == '' ||
			formState?.password == '' ||
			formState?.isActive == '' ||
			formState?.email == '' ||
			formState?.maxBalance == ''
		)
			return false;
		return true;
	};

	const onSave = async () => {
		const { wholesellerAdmin } = await networkRequest({
			method: 'POST',
			url: 'wholesellers',
			body: {
				name: formState?.name,
				code: formState?.code,
				fixedCommision: parseInt(formState?.fixedCommision),
				isCreditApplicable: formState?.isCreditApplicable,
				credit: parseInt(formState?.credit),
				balance: parseInt(formState?.balance),
				maxBalance: parseInt(formState?.maxBalance),
				wholesellerAdmin: {
					firstName: formState?.firstName,
					lastName: formState?.lastName,
					email: formState?.email,
				},
			},
			loadingStateSetter: setLoading,
			successMessage: 'Wholesaler created.',
		});

		if (wholesellerAdmin) {
			dispatch(
				agencyCredentialsModal({ isOpen: true, user: wholesellerAdmin })
			);
			router.push('/admin/wholesaler');
		}
	};
	return (
		<>
			<h2 className='text-4xl font-bold leading-7 text-gray-900'>
				Create Wholesaler
			</h2>
			<div className='flex justify-between'></div>
			<p className='mt-2 mb-5 flex items-center text-sm text-gray-500'>
				Create a new wholesaler for your travel agency.
			</p>
			<div className='row'>
				<div className='col-md-6'>
					<Input
						name='name'
						type='text'
						label='Name'
						placeholder='John'
						value={formState?.name}
						onChange={changeHandler}
						allowNumbers={false}
						regex='^[A-Za-z]+ ?[A-Za-z]*$'
						required
					/>
				</div>
				<div className='col-md-6'>
					<Input
						name='code'
						type='text'
						label='Code'
						placeholder='123'
						maxLength={3}
						value={formState?.code}
						onChange={changeHandler}
						allowNumbers={false}
						regex='^[A-Za-z]+ ?[A-Za-z]*$'
						required
					/>
				</div>

				<div className='col-md-6'>
					<Input
						name='fixedCommision'
						type='number'
						label='Fixed Commision'
						placeholder='10%'
						value={formState?.fixedCommision}
						onChange={changeHandler}
						required
					/>
				</div>
				<div className='row'>
					<div className='col-md-6'>
						<Input
							name='firstName'
							type='text'
							label='First Name'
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
							label='Last Name'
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
							name='email'
							type='text'
							label='Email address'
							placeholder='johndoe@gmail.com'
							value={formState?.email}
							onChange={changeHandler}
							required
						/>
					</div>

					<div className='col-md-6'>
						<Input
							name='password'
							type='password'
							label='Password'
							placeholder='Password'
							value={formState?.password}
							onChange={changeHandler}
							allowNumbers={false}
							// regex='^[A-Za-z]+ ?[A-Za-z]*$'
							required
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='username'
							type='text'
							label='Username'
							placeholder='Doe123'
							value={formState?.username}
							onChange={changeHandler}
							allowNumbers={false}
							// regex='^[A-Za-z]+ ?[A-Za-z]*$'
							required
						/>
					</div>

					<div className='col-md-6'>
						<Input
							name='isActive'
							type='select'
							label='Is Active'
							placeholder='Select any status'
							options={IS_ACTIVE}
							value={formState?.isActive}
							onChange={changeHandler}
							allowNumbers={false}
							regex='^[A-Za-z]+ ?[A-Za-z]*$'
							required
						/>
					</div>

					<div className='col-md-6'>
						<Input
							name='isCreditApplicable'
							type='select'
							label='Is Credit Applicable'
							options={[
								{ label: 'Yes', value: true },
								{ label: 'No', value: false },
							]}
							value={formState?.isCreditApplicable}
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
								required={formState?.isCreditApplicable == 'true'}
							/>
						</div>
					)}
					<div className='col-md-6'>
						<Input
							name='balance'
							type='number'
							label='Balance'
							placeholder='20 AED'
							value={0}
							onChange={changeHandler}
							regex='^-?\d+(\.\d+)?$'
							disabled
						/>
					</div>
					<div className='col-md-6'>
						<Input
							name='maxBalance'
							type='number'
							label='Maximum Allowed Balance'
							placeholder='20 AED'
							value={formState?.maxBalance}
							onChange={changeHandler}
							// allowNumbers={false}
							regex='^-?\d+(\.\d+)?$'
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
	);
};

export default CreateWholeSeller;
