'use client';
import CustomButton from '@/components/@general/CustomButton';
import Input from '@/components/@general/Input';
import Loader from '@/components/@general/Loader';
import CvnAdminFilters from '@/components/policies/CvnAdminFilters';
import PoliciesTable from '@/components/tables/PoliciesTable';
import CVNAdminLayout from '@/layout/CVNAdminLayout';
import networkRequest from '@/utilities/networkRequest';
import objectToQueryParams from '@/utilities/objectToQueryParams';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const WholesalerPolices = () => {
	const dispatch = useDispatch();

	const currentUser = useSelector((state) => state.adminReducer.currentUser);

	const [policies, setPolicies] = useState();
	// const [filteredPolicies, setFilteredPolicies] = useState([]);
	const [pagination, setPagination] = useState();
	const [showFilters, setShowFilters] = useState(false);
	const [filters, setFilters] = useState(null);
	const [wholesalers, setWholesalers] = useState([]);
	const [agencies, setAgencies] = useState([]);
	const [users, setUsers] = useState([]);
	const [partners, setPartners] = useState(false);
	const [formState, setFormState] = useState({
		wholesaler: '',
		agency: '',
		user: '',
	});

	useEffect(() => {
		if (!currentUser) return;
		getPolicies({ page: 1 });
		if (currentUser.permission === 'SUPER') dispatch(getAllUsers());
		// dispatch(getAllUsers());
	}, [currentUser]);

	const getPolicies = async ({ page, queryParams }) => {
		setPolicies();
		setPagination();
		const queryParamStr = objectToQueryParams({
			...queryParams,
			...(queryParams?.status && { status: queryParams?.status?.value }),
			...(queryParams?.productCode && {
				productCode: queryParams?.productCode?.value,
			}),
			...(queryParams?.createdBy && {
				createdBy: queryParams?.createdBy?.value,
			}),
			...(queryParams?.from && { from: queryParams?.from?.value }),
			...(queryParams?.to && { to: queryParams?.to?.value }),
		});
		const { policies, pagination } = await networkRequest({
			method: 'GET',
			url: `policies/${page - 1}?timezone=${
				Intl.DateTimeFormat().resolvedOptions().timeZone
			}&${queryParamStr}&agencyId=${formState.agency}&wholesellerId=${
				formState.wholesaler
			}&createdBy=${formState.user}&partners=${partners}`,
		});
		setPolicies(policies);
		// setFilteredPolicies(policies);
		setPagination(pagination);
	};

	const onPageChange = (page) => {
		getPolicies({ page });
	};

	const applyFilters = () => {
		getPolicies({ page: 1, queryParams: filters });
	};

	const resetFilters = () => {
		setFilters({
			number: '',
			status: null,
			productCode: null,
			createdBy: null,
			from: null,
			to: null,
			leadFirstName: '',
			leadLastName: '',
			departureDateFrom: null,
			departureDateTo: null,
			bookingDateFrom: null,
			bookingDateTo: null,
		});
		getPolicies({ page: 1, queryParams: null });
	};

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFormState({ ...formState, [name]: value });

		if (name === 'wholesaler') {
			getAgencies(value);
		} else if (name === 'agency') {
			getAllUsers(value);
		}
	};

	const getWholesalers = async () => {
		const { wholesellers } = await networkRequest({
			method: 'GET',
			url: 'cvn-admins/wholesellers',
		});
		setWholesalers(wholesellers);
	};

	const getAgencies = async (value) => {
		const { agencies } = await networkRequest({
			method: 'GET',
			url: `wholesellers/get-agencies?wholesellerId=${value}`,
		});
		setAgencies(agencies);
	};

	const getAllUsers = async (value) => {
		const { users } = await networkRequest({
			method: 'GET',
			url: `wholesellers/get-users?agencyId=${value}`,
		});
		setUsers(users);
	};

	useEffect(() => {
		getWholesalers();
	}, []);

	const resetSearchedPolicies = () => {
		setFormState({ wholesaler: '', agency: '', user: '' });
		setWholesalers([]);
		setAgencies([]);
		setUsers([]);
	};

	return (
		<CVNAdminLayout>
			<h2 className='text-4xl font-bold leading-7 text-gray-900'>
				Bookings {pagination && `(${pagination?.totalRecords})`}
			</h2>
			<p className='mt-2 mb-4 flex items-center text-sm text-gray-500'>
				View all bookings or search based on given filters.
			</p>
			<div className='row flex justify-startmt-3'>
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
				<div className='col-md-4'>
					<Input
						name='agency'
						type='select'
						label='Select Agency'
						placeholder='Select any'
						options={[
							{ label: 'Select All', value: 'all' },
							...(agencies?.map((agency) => ({
								label: agency.name,
								value: agency.agencyId,
							})) || []),
						]}
						value={formState?.agency}
						onChange={changeHandler}
					/>
				</div>
				<div className='col-md-4'>
					<Input
						name='user'
						type='select'
						label='Select User'
						placeholder='Select any'
						options={[
							{ label: 'Select All', value: 'all' },
							...(users?.map((user) => ({
								label: user.username,
								value: user.userId,
							})) || []),
						]}
						value={formState?.user}
						onChange={changeHandler}
					/>
				</div>
				<div className='col-md-1'>
					<Input
						name='user'
						type='checkbox'
						label='Partners'
						value={partners}
						onChange={() => setPartners(!partners)}
					/>
				</div>
			</div>
			<div className='row flex justify-end mb-3'>
				<div className='col-md-2'>
					<CustomButton
						label='Reset'
						type='gray-thin'
						onClick={resetSearchedPolicies}
					/>
				</div>
				<div className='col-md-2'>
					<CustomButton
						label='Apply'
						type='secondary-thin'
						onClick={() => getPolicies({ page: 1 })}
					/>
				</div>
			</div>
			{showFilters && (
				<React.Fragment>
					<CvnAdminFilters
						filters={filters}
						setFilters={setFilters}
					/>
					<div className='row flex justify-end mb-3 mt-3'>
						<div className='col-md-2'>
							<CustomButton
								label='Reset'
								type='gray-thin'
								onClick={resetFilters}
							/>
						</div>
						<div className='col-md-2'>
							<CustomButton
								label='Apply'
								type='secondary-thin'
								onClick={applyFilters}
							/>
						</div>
					</div>
				</React.Fragment>
			)}
			<p
				className='mt-2 mb-4 text-center text-md text-blue-800 cursor-pointer hover:underline'
				onClick={() => setShowFilters(!showFilters)}
			>
				{!showFilters ? (
					<React.Fragment>
						<i class='fa-solid fa-magnifying-glass mr-3'></i>
						Search and filter
					</React.Fragment>
				) : (
					<React.Fragment>
						<i class='fa-solid fa-chevron-up mr-3'></i>
						Hide filters
					</React.Fragment>
				)}
			</p>
			<Loader renderChildren={policies}>
				<PoliciesTable
					policies={policies}
					paginationVars={pagination}
					onPageChange={onPageChange}
				/>
			</Loader>
		</CVNAdminLayout>
	);
};

export default WholesalerPolices;
