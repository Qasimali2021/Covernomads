import AddTopUpModal from '@/modals/AddTopUpModal';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

const WholesalersTable = ({ users }) => {
	const rowsPerPage = 10;
	const router = useRouter();

	const [data, setData] = useState(users);
	const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
	const [currentPage, setCurrentPage] = useState(1);
	const [addCreditModal, setAddCreditModal] = useState(false);
	// const [username, setUsername] = useState('');

	//restructure data
	useEffect(() => {
		setData(
			users?.map((user) => {
				return {
					userId: user?._id,
					username: user?.username,
					firstName: user?.firstName,
					lastName: user?.lastName,
					email: user?.email,
					systemRole:
						user?.permission == 'SUPER'
							? 'Agent Super User'
							: 'Agent Standard User',
					isActive: user?.isActive ? 'Yes' : 'No',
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
	const [id, setId] = useState('');
	const OpenTopUpModal = (row) => {
		setId(row?.userId);
		setAddCreditModal(true);
	};
	console.log('data', paginatedData);
	return (
		<div className='mx-auto'>
			<div className='overflow-x-auto'>
				<table className='min-w-full divide-y divide-gray-200 border border-gray-300'>
					<thead className='bg-gray-100'>
						<tr>
							<th
								onClick={() => sortData('username')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Username {getSortIcon('username')}
							</th>
							<th
								onClick={() => sortData('firstName')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								First Name {getSortIcon('firstName')}
							</th>
							<th
								onClick={() => sortData('lastName')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Last Name {getSortIcon('lastName')}
							</th>
							<th
								onClick={() => sortData('email')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'
							>
								Email {getSortIcon('email')}
							</th>
							<th
								onClick={() => sortData('systemRole')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'
							>
								System Role {getSortIcon('systemRole')}
							</th>
							<th
								onClick={() => sortData('isActive')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Is Active? {getSortIcon('isActive')}
							</th>
							<th
								onClick={() => sortData('isActive')}
								className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'
							>
								Top up? {getSortIcon('isActive')}
							</th>
						</tr>
					</thead>
					<tbody className='bg-white divide-y divide-gray-200'>
						{paginatedData.map((row, index) => (
							<tr key={index}>
								<td
									onClick={() => router.push(`/admin/wholesaler/${row.userId}`)}
									className='px-6 py-2 underline cursor-pointer whitespace-nowrap text-sm font-medium text-gray-900 border border-gray-300'
								>
									{row.username}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.firstName}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.lastName}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.email}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.systemRole}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.isActive}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									<button onClick={() => OpenTopUpModal(row)}>
										<i
											class='fa fa-plus text-md text-green-500 px-4'
											aria-hidden='true'
										></i>
									</button>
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
			{addCreditModal && (
				<AddTopUpModal
					isOpen={true}
					modalCloseHandler={() => setAddCreditModal(false)}
					id={id}
				/>
			)}
		</div>
	);
};

export default WholesalersTable;
