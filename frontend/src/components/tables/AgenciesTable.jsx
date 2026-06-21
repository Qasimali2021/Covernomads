import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const AgenciesTable = ({ users }) => {
	const rowsPerPage = 10;
	const router = useRouter();
	const currentURL = usePathname();

	const [data, setData] = useState(users);
	const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
	const [currentPage, setCurrentPage] = useState(1);

	useEffect(() => {
		setData(
			users?.map((user) => {
				return {
					agencyId: user?.agencyId,
					name: user?.name,
					code: user?.code,
					insurer: user?.insurer,
					wholeseller: user?.wholeseller,
					commissionPercentage: user?.commissionPercentage,
					isCreditApplicable: user?.isCreditApplicable,
					credit: user?.credit,
					status: user?.status,
					balance: user?.balance,
					maxBalance: user?.maxBalance,
				};
			})
		);
	}, [users]);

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

	const paginatedData = data.slice(
		(currentPage - 1) * rowsPerPage,
		currentPage * rowsPerPage
	);

	const nextPage = () => {
		if (currentPage < Math.ceil(data.length / rowsPerPage)) {
			setCurrentPage(currentPage + 1);
		}
	};

	const prevPage = () => {
		if (currentPage > 1) {
			setCurrentPage(currentPage - 1);
		}
	};

	const getSortIcon = (key) => {
		if (sortConfig.key !== key) return null;
		if (sortConfig.direction === 'ascending')
			return <i className='fas fa-arrow-up ml-2'></i>;
		return <i className='fas fa-arrow-down  ml-2'></i>;
	};

	return (
		<div className='mx-auto'>
			<div className='overflow-x-auto'>
				<table className='min-w-full divide-y divide-gray-200 border border-gray-300'>
					<thead className='bg-gray-100'>
						<tr>
							<th
								onClick={() => sortData('name')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Name {getSortIcon('name')}
							</th>
							<th
								onClick={() => sortData('code')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Code {getSortIcon('code')}
							</th>
							<th
								onClick={() => sortData('commissionPercentage')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Discount Percentage {getSortIcon('commissionPercentage')}
							</th>
							<th
								onClick={() => sortData('isCreditApplicable')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'
							>
								Is Credit Applicable {getSortIcon('isCreditApplicable')}
							</th>
							<th
								onClick={() => sortData('balance')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'
							>
								Current Balance {getSortIcon('balance')}
							</th>
							<th
								onClick={() => sortData('Max Balance Limit')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'
							>
								Max. Balance {getSortIcon('maxBalance')}
							</th>
							<th
								onClick={() => sortData('status')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'
							>
								Status {getSortIcon('status')}
							</th>
						</tr>
					</thead>
					<tbody className='bg-white divide-y divide-gray-200'>
						{paginatedData.map((row, index) => (
							<tr key={index}>
								<td
									onClick={() =>
										router.push(
											currentURL.startsWith('/admin/')
												? `/admin/agency/${row.agencyId}`
												: `/wholesaler/agency/${row.agencyId}`
										)
									}
									className='px-6 py-2 underline cursor-pointer whitespace-nowrap text-sm font-medium text-gray-900 border border-gray-300'
								>
									{row.name}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.code}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.commissionPercentage}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.isCreditApplicable === true ? 'Yes' : 'No'}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.balance}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.maxBalance}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.status ? 'Active' : 'Inactive'}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<div className='flex justify-between items-center mt-4'>
				<button
					onClick={prevPage}
					className='inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50'
				>
					<i className='fas fa-chevron-left mr-2'></i>
					Previous
				</button>
				<span className='text-sm text-gray-700'>
					Page {currentPage} of {Math.ceil(data.length / rowsPerPage)}
				</span>
				<button
					onClick={nextPage}
					className='inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50'
				>
					Next
					<i className='fas fa-chevron-right ml-2'></i>
				</button>
			</div>
		</div>
	);
};

export default AgenciesTable;
