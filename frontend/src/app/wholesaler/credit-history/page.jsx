'use client';
import Breadcrumb from '@/components/@general/Breadcrumb';
import CustomButton from '@/components/@general/CustomButton';
import CustomDateInput from '@/components/@general/CustomDateInput';
import Input from '@/components/@general/Input';
import Loader from '@/components/@general/Loader';
import CreditHistoryTable from '@/components/tables/CreditHistoryTable';
import WholeSellerLayout from '@/layout/WholeSellerLayout';
import { getAllAgencies } from '@/redux/actions/agency.actions';
import networkRequest from '@/utilities/networkRequest';
import objectToQueryParams from '@/utilities/objectToQueryParams';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';

const CreditHistory = () => {
	const [creditHistory, setCreditHistory] = useState();
	const [filters, setFilters] = useState();
	const [agencyId, setAgencyId] = useState('all');
	const dispatch = useDispatch();

	useEffect(() => {
		getCreditHistory({ queryParams: null });
	}, [agencyId]);

	const getCreditHistory = async ({ queryParams }) => {
		setCreditHistory();
		const queryParamStr = objectToQueryParams(queryParams);
		const { creditHistory } = await networkRequest({
			method: 'GET',
			url: `credit-histories?timezone=${
				Intl.DateTimeFormat().resolvedOptions().timeZone
			}&${queryParamStr}&agencyId=${agencyId}`,
		});
		setCreditHistory(creditHistory);
	};

	const applyFilters = () => {
		getCreditHistory({ queryParams: filters });
	};

	const resetFilters = () => {
		setFilters({
			topUpDateFrom: null,
			topUpDateTo: null,
		});
		getCreditHistory({ queryParams: null });
	};

	const allAgencies = useSelector((state) => state.agencyReducer.allAgencies);
	useEffect(() => {
		dispatch(getAllAgencies());
	}, []);

	return (
		<WholeSellerLayout>
			<Breadcrumb
				links={[
					{ title: 'Dashboard', href: '/wholesaler/dashboard' },
					{ title: 'Credit History', href: '/wholesaler/credit-history' },
				]}
			/>
			<>
				<div className='row d-flex justify-content-between mb-3'>
					<div className='col-sm-4'>
						<h2 className='text-4xl font-bold leading-7 text-gray-900'>
							Credit History
						</h2>
						<p className='mt-2 flex items-center text-sm text-gray-500'>
							View all records of any credit top ups for your agency.
						</p>
					</div>
				</div>

				<div className='row'>
					<div className='col-md-3'>
						<Input
							type='select'
							label='Agency'
							options={[
								{ label: 'All Agencies', value: 'all' },
								...(allAgencies?.map((agency) => ({
									label: agency.name,
									value: agency.agencyId,
								})) || []),
							]}
							value={agencyId || 'all'}
							onChange={(e) =>
								e.target.value === 'all'
									? setAgencyId('all')
									: setAgencyId(e.target.value)
							}
						/>
					</div>
					<div className='col-md-3'>
						<CustomDateInput
							label='Top Up Date - Start'
							max={moment().format('YYYY-MM-DD')}
							value={filters?.topUpDateFrom}
							onChange={(e) => setFilters({ ...filters, topUpDateFrom: e })}
							clearable
						/>
					</div>
					<div className='col-md-3'>
						<CustomDateInput
							label='Top Up Date - End'
							max={moment().format('YYYY-MM-DD')}
							value={filters?.topUpDateTo}
							onChange={(e) => setFilters({ ...filters, topUpDateTo: e })}
							clearable
						/>
					</div>
				</div>
				<div className='row mb-5'>
					<div className='col-md-8' />
					<div className='col-md-2 flex items-end'>
						<CustomButton
							label='Reset'
							type='gray-thin'
							onClick={resetFilters}
						/>
					</div>
					<div className='col-md-2 flex items-end'>
						<CustomButton
							label='Apply'
							type='secondary-thin'
							onClick={applyFilters}
						/>
					</div>
				</div>
				<Loader renderChildren={creditHistory}>
					<CreditHistoryTable
						creditHistory={creditHistory}
						agencies={allAgencies}
					/>
				</Loader>
			</>
		</WholeSellerLayout>
	);
};

export default CreditHistory;
