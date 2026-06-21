import moment from 'moment';
import React, { useEffect, useState } from 'react';

const CreditHistoryTable = ({ creditHistory }) => {
	const rowsPerPage = 10;

	const [data, setData] = useState(creditHistory);
	const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
	const [currentPage, setCurrentPage] = useState(1);

	//restructure data
	useEffect(() => {
		setData(
			creditHistory?.map((log) => {
				return {
					agency: log?.agency,
					oldValue: `AED ${log.oldValue}`,
					topUpValue: `AED ${log.topUpValue}`,
					newValue: `AED ${log.newValue}`,
					remarks: log?.remarks,
					toppedUpBy: `${log?.createdBy?.firstName} ${log?.createdBy?.lastName}`,
					toppedUpDate: moment(log?.createdAt).format('DD-MM-YYYY hh:mm a'),
				};
			})
		);
	}, [creditHistory]);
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
							<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'>
								#
							</th>
							<th
								onClick={() => sortData('agency')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Agency {getSortIcon('agency')}
							</th>
							<th
								onClick={() => sortData('oldValue')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Old Credit {getSortIcon('oldValue')}
							</th>
							<th
								onClick={() => sortData('topUpValue')}
								className='px-6 py-3 text-left text-xs whitespace-nowrap font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Topped Up Credit {getSortIcon('topUpValue')}
							</th>
							<th
								onClick={() => sortData('newValue')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'
							>
								New Credit {getSortIcon('newValue')}
							</th>
							<th
								onClick={() => sortData('remarks')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'
							>
								Remarks {getSortIcon('remarks')}
							</th>
							<th
								onClick={() => sortData('toppedUpBy')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Topped up by {getSortIcon('toppedUpBy')}
							</th>
							<th
								onClick={() => sortData('toppedUpDate')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'
							>
								Topped Up Date {getSortIcon('toppedUpDate')}
							</th>
						</tr>
					</thead>
					<tbody className='bg-white divide-y divide-gray-200'>
						{paginatedData.map((row, index) => (
							<tr key={index}>
								<td className='px-6 py-2 whitespace-nowrap text-sm font-medium text-gray-900 border border-gray-300'>
									{index + 1}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm font-medium text-gray-900 border border-gray-300'>
									{row.agency}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.oldValue}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.topUpValue}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.newValue}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.remarks}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									Admin
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.toppedUpDate}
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

export default CreditHistoryTable;
