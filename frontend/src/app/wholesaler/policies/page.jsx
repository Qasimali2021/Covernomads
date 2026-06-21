'use client';
import CustomButton from '@/components/@general/CustomButton';
import Loader from '@/components/@general/Loader';
import Filters from '@/components/policies/Filters';
import WholesalerFilters from '@/components/policies/WholesalerFilters';
import PoliciesTable from '@/components/tables/PoliciesTable';
import MainLayout from '@/layout/MainLayout';
import WholeSellerLayout from '@/layout/WholeSellerLayout';
import { getAllUsers } from '@/redux/actions/user.actions';
import networkRequest from '@/utilities/networkRequest';
import objectToQueryParams from '@/utilities/objectToQueryParams';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const AllPolicies = () => {
	const dispatch = useDispatch();

	const currentUser = useSelector(
		(state) => state.wholesellerReducer.currentWholeSeller
	);

	const [policies, setPolicies] = useState();
	const [pagination, setPagination] = useState();
	const [showFilters, setShowFilters] = useState(false);
	const [filters, setFilters] = useState(null);

	useEffect(() => {
		if (!currentUser) return;
		getPolicies({ page: 1 });
		if (currentUser.permission === 'SUPER') dispatch(getAllUsers());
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
			}&${queryParamStr}`,
		});
		setPolicies(policies);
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
			agencyId: null,
			from: null,
			to: null,
			leadFirstName: '',
			leadLastName: '',
			departureDateFrom: null,
			departureDateTo: null,
			bookingDateFrom: null,
			bookingDateTo: null,
			userId: null,
		});
		getPolicies({ page: 1, queryParams: null });
	};

	return (
		<WholeSellerLayout>
			<h2 className='text-4xl font-bold leading-7 text-gray-900'>
				Bookings {pagination && `(${pagination?.totalRecords})`}
			</h2>
			<p className='mt-2 mb-4 flex items-center text-sm text-gray-500'>
				View all bookings or search based on given filters.
			</p>
			{showFilters && (
				<React.Fragment>
					<WholesalerFilters
						filters={filters}
						setFilters={setFilters}
						currentUser={currentUser}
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
		</WholeSellerLayout>
	);
};

export default AllPolicies;
