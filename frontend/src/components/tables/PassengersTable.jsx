import moment from 'moment';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

const PassengersTable = ({ passengers }) => {
	return (
		<div className='mx-auto'>
			<div className='overflow-x-auto'>
				<table className='min-w-full divide-y divide-gray-200 border border-gray-300'>
					<thead className='bg-gray-100'>
						<tr>
							<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[5%]'>
								#
							</th>
							<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[10%]'>
								Type
							</th>
							<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'>
								Fullname
							</th>
							<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[15%]'>
								Date of birth
							</th>
							<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[20%]'>
								City
							</th>
							<th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer w-[30%]'>
								Country
							</th>
						</tr>
					</thead>
					<tbody className='bg-white divide-y divide-gray-200'>
						{passengers?.map((row, index) => (
							<tr key={index}>
								<td className='px-6 py-2 cursor-pointer whitespace-nowrap text-sm font-medium text-gray-900 border border-gray-300'>
									{index + 1}
								</td>
								<td className='capitalize px-6 py-2 cursor-pointer whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row?.type}
								</td>
								<td className='px-6 py-2 cursor-pointer whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.firstName + ' ' + row.lastName}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{moment(row.dob).format('DD/MM/YYYY')}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row?.cityOfResidence?.value || 'N/A'}
								</td>
								<td className='px-6 py-2 whitespace-nowrap text-sm text-gray-800 border border-gray-300'>
									{row.countryOfResidence?.label}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
};

export default PassengersTable;
