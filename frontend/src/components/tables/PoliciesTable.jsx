import { COUNTRIES } from '@/countriesList';
import {
	amendPolicyModal,
	policyCancelConfirmModel,
	policyEmailModal,
	raiseTicketModal,
} from '@/redux/actions/modal.actions';
import networkRequest from '@/utilities/networkRequest';
import roundNumber from '@/utilities/roundNumber';
import { Pagination } from '@mui/material';
import { capitalize } from 'lodash';
import moment from 'moment';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';

const PoliciesTable = ({ policies, paginationVars, onPageChange }) => {
	const dispatch = useDispatch();
	const currentUrl = usePathname();

	const [data, setData] = useState();
	const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
	//restructure data
	useEffect(() => {
		setData(
			policies?.map((policy) => {
				return {
					policyId: policy._id,
					policyNumber: policy?.number,
					plan: `Travel Insurance ${policy?.product?.name}`,
					status: capitalize(policy?.status),
					agency: policy?.agency?.name,
					policyHolder: `${policy?.policyHolder?.firstName} ${policy?.policyHolder?.lastName}`,
					policyHolderEmail: policy?.policyHolder?.email,
					// originCountry: COUNTRIES.find(
					// 	(country) => country.code === policy?.from
					// )?.name,
					// destinationCountry: COUNTRIES.find(
					// 	(country) => country.code === policy?.to
					// )?.name,
					// departureDate: moment(policy?.departureDate).format('DD-MM-YYYY'),
					// returnDate: policy?.returnTrip
					// 	? moment(policy?.returnDate).format('DD-MM-YYYY')
					// 	: 'N/A',
					departureDate: policy?.departureDate,
					deductionAgency: policy?.deduction?.agency,
					deductionWholeseller: policy?.deduction?.wholeseller,
					returnDate: policy?.returnDate,
					premium: `AED ${roundNumber(policy?.totalPremium?.AED, 2)}`,
					bookingAgent: `${policy?.createdBy?.firstName} ${policy?.createdBy?.lastName}`,
					bookingDate: moment(policy?.createdAt).format('DD-MM-YYYY hh:mm a'),
					coi: policy?.coi,
					invoice: policy?.invoice,
					receipt: policy?.receipt,
					cancellation: policy?.cancellation,
					policyHolderFirstName: policy?.policyHolder?.firstName,
					policyHolderLastName: policy?.policyHolder?.lastName,
					policyHolderGender: policy?.policyHolder?.gender,
					policyHolderNationality: policy?.policyHolder?.nationality,
					policyHolderDOB: policy?.policyHolder?.dob,
					policyHolderPassport: policy?.policyHolder?.passportNumber,
					passengerType: policy?.policyHolder?.type,
					agencyId: policy?.agency?._id,
					productType: policy?.product?.type,
					isDepartureAmended: policy?.amend?.departureDate,
					isReturnAmended: policy?.amend?.returnDate,
				};
			})
		);
	}, [policies]);

	const sortData = (key) => {
		let direction = 'ascending';
		if (sortConfig.key === key && sortConfig.direction === 'ascending') {
			direction = 'descending';
		}

		const sortedData = [...data].sort((a, b) => {
			if (a[key] < b[key]) {
				return direction === 'ascending' ? -1 : 1;
			}
			if (a[key] > b[key]) {
				return direction === 'ascending' ? 1 : -1;
			}
			return 0;
		});
		setSortConfig({ key, direction });
		setData(sortedData);
	};

	const getSortIcon = (key) => {
		if (sortConfig.key !== key) return null;
		if (sortConfig.direction === 'ascending')
			return <i className='fas fa-arrow-up ml-2'></i>;
		return <i className='fas fa-arrow-down  ml-2'></i>;
	};

	const openEmailModal = (policyId, email) => {
		dispatch(policyEmailModal({ isOpen: true, policyId, defaultEmail: email }));
	};

	const openAmendPolicyModal = (policyId, policy) => {
		dispatch(
			amendPolicyModal({
				isOpen: true,
				policyId,
				policy,
				onSuccess: () => onPageChange(paginationVars?.currentPage + 1),
			})
		);
	};

	const openRaiseTicketModal = (policyId, policy) => {
		if (currentUrl === '/policies') {
			dispatch(
				raiseTicketModal({
					isOpen: true,
					policy: policy,
					policyId: policyId,
				})
			);
		} else if (currentUrl === '/admin/policies') {
			dispatch(
				policyCancelConfirmModel({
					isOpen: true,
					policyId,
					policy,
				})
			);
		}
	};

	const handleAccept = (policyId) => {
		const { msg } = networkRequest({
			url: `policies/update-policy-status`,
			method: 'PATCH',
			body: {
				policyId: policyId,
				cancellation: false,
				status: 'cancelled',
				type: 'accept',
			},
		})
			.then((res) => {
				toast.success(res?.msg);
				window.location.reload();
			})
			.catch((err) => {
				toast.error(err?.msg);
			});
	};

	const handleReject = (policyId) => {
		const { msg } = networkRequest({
			url: `policies/update-policy-status`,
			method: 'PATCH',
			body: {
				policyId: policyId,
				cancellation: false,
				type: 'reject',
			},
		})
			.then((res) => {
				toast.success(res?.msg);
				window.location.reload();
			})
			.catch((err) => {
				toast.error(err?.msg);
			});
	};

	return (
		<div className='mx-auto'>
			<div className='overflow-x-auto'>
				<table className='policies-table min-w-full divide-y divide-gray-200 border border-gray-300'>
					<thead className='bg-gray-100'>
						<tr>
							<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'>
								Documents
							</th>
							<th
								onClick={() => sortData('policyNumber')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[10%]'
							>
								Certificate No. {getSortIcon('policyNumber')}
							</th>
							{/* <th
								onClick={() => sortData('plan')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[10%]'
							>
								Plan {getSortIcon('plan')}
							</th> */}
							<th
								onClick={() => sortData('status')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[5%]'
							>
								Status {getSortIcon('status')}
							</th>
							{/* <th
								onClick={() => sortData('cancellation')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[5%]'
							>
								Cancellation {getSortIcon('cancellation')}
							</th> */}
							{currentUrl === '/admin/policies' && (
								<th
									onClick={() => sortData('policyActions')}
									className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[5%]'
								>
									Cancel Actions {getSortIcon('policyActions')}
								</th>
							)}
							{!currentUrl === '/policies' && (
								<th
									onClick={() => sortData('agency')}
									className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[5%]'
								>
									Agency {getSortIcon('agency')}
								</th>
							)}

							<th
								onClick={() => sortData('policyHolder')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[10%]'
							>
								Policy Holder {getSortIcon('policyHolder')}
							</th>
							{/* <th
								onClick={() => sortData('originCountry')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[5%]'
							>
								Origin Country {getSortIcon('originCountry')}
							</th> */}
							{/* <th
								onClick={() => sortData('destinationCountry')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[5%]'
							>
								Destination Country {getSortIcon('destinationCountry')}
							</th> */}
							<th
								onClick={() => sortData('departureDate')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[10%]'
							>
								Departure Date {getSortIcon('departureDate')}
							</th>
							{/* <th
								onClick={() => sortData('returnDate')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[10%]'
							>
								Return Date {getSortIcon('returnDate')}
							</th> */}
							<th
								onClick={() => sortData('premium')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[10%]'
							>
								Premium {getSortIcon('premium')}
							</th>
							{/* <th
								onClick={() => sortData('bookingAgent')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[10%]'
							>
								Booking Agent {getSortIcon('bookingAgent')}
							</th> */}
							<th
								onClick={() => sortData('bookingDate')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[10%]'
							>
								Booking Date {getSortIcon('bookingDate')}
							</th>
							<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[10%]'>
								Actions
							</th>
						</tr>
					</thead>
					<tbody className='bg-white divide-y divide-gray-200'>
						{data?.map((policy, index) => (
							<tr key={index}>
								<td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									<a
										className='cursor-pointer flex text-blue-500 underline font-[600]'
										href={policy.coi}
										target='__blank'
									>
										<i class='fa-solid fa-download mr-2'></i>
										COI
									</a>
									<a
										className='cursor-pointer flex text-blue-500 underline font-[600]'
										href={policy.invoice}
										target='__blank'
									>
										<i class='fa-solid fa-download mr-2'></i>
										Invoice
									</a>
									<a
										className='cursor-pointer flex text-blue-500 underline font-[600]'
										href={policy.receipt}
										target='__blank'
									>
										<i class='fa-solid fa-download mr-2'></i>
										Receipt
									</a>
								</td>
								<td className='px-2 py-1 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{policy.policyNumber}
								</td>
								{/* <td className='px-2 py-1 text-sm whitespace-nowrap text-gray-800 border border-gray-300'>
									{policy.plan}
								</td> */}
								<td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									{policy.status}
								</td>
								{/* <td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									{policy.cancellation ? 'Yes' : 'No'}
								</td> */}
								{currentUrl === '/admin/policies' && (
									<td className='flex flex-col justify-center items-center space-y-1 px-2 py-2 text-sm text-gray-800'>
										{policy.cancellation && (
											<>
												<button
													className='cursor-pointer font-[600] text-blue-500'
													onClick={() => handleAccept(policy.policyId)}
												>
													Accept
												</button>
												<button
													className='cursor-pointer font-[600] text-red-500'
													onClick={() => handleReject(policy.policyId)}
												>
													Reject
												</button>
											</>
										)}
									</td>
								)}
								{!currentUrl === '/policies' && (
									<td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
										{policy.agency}
									</td>
								)}

								<td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									{policy.policyHolder}
								</td>
								{/* <td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									{policy.originCountry}
								</td>
								<td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									{policy.destinationCountry}
								</td> */}
								<td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									{moment(policy.departureDate).format('DD-MM-YYYY')}
								</td>
								{/* <td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									{moment(policy.returnDate).format('DD-MM-YYYY')}
								</td> */}
								<td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									{policy.premium}
								</td>
								{/* <td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									{policy.bookingAgent}
								</td> */}
								<td className='px-2 py-1 text-sm text-gray-800 border border-gray-300'>
									{policy.bookingDate}
								</td>
								<td className='px-2 py-1 text-sm whitespace-nowrap text-gray-800 border border-gray-300 w-[30%]'>
									{(currentUrl === '/admin/policies' ||
										currentUrl === '/wholesaler/policies') && (
										<div
											className='cursor-pointer flex text-blue-500 font-[600] hover:text-blue-700 '
											onClick={() =>
												openEmailModal(
													policy.policyId,
													policy.policyHolderEmail
												)
											}
										>
											<i class='fa-solid fa-envelope mr-2 mt-[2px]'></i>
											Send Email
										</div>
									)}
									{policy.status !== 'Cancelled' &&
										!moment(policy.departureDate).isBefore(
											moment(),
											'minutes'
										) && (
											<div
												className='cursor-pointer flex text-blue-500 font-[600] hover:text-blue-700 '
												onClick={() =>
													openAmendPolicyModal(policy.policyId, policy)
												}
											>
												<i class='fa-solid fa-pen-to-square mr-2'></i>
												Amend Policy
											</div>
										)}
									{currentUrl === '/admin/policies' &&
										policy.status === 'Confirmed' && (
											<div
												className='cursor-pointer flex text-blue-500 font-[600] hover:text-blue-700 '
												onClick={() =>
													openRaiseTicketModal(policy.policyId, policy)
												}
											>
												<i class='fa-solid fa-ticket mr-2 mt-[2px]'></i>
												Cancel Policy
											</div>
										)}
									{currentUrl === '/policies' &&
										moment(policy.departureDate).isAfter(moment()) && (
											<div
												className='cursor-pointer flex text-blue-500 font-[600] hover:text-blue-700 '
												onClick={() =>
													openRaiseTicketModal(policy.policyId, policy)
												}
											>
												<i class='fa-solid fa-ticket mr-2 mt-[2px]'></i>
												Raise Ticket
											</div>
										)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<div className='flex justify-center items-center mt-4'>
				<Pagination
					page={paginationVars?.currentPage + 1}
					count={paginationVars?.totalPages}
					variant='outlined'
					shape='rounded'
					onChange={(e, value) => onPageChange(value)}
					disabled={paginationVars?.totalPages === 1}
				/>
			</div>
		</div>
	);
};

export default PoliciesTable;
