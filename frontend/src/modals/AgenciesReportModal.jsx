import React, { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import networkRequest from '@/utilities/networkRequest';
import moment from 'moment';
import CustomDateInput from '@/components/@general/CustomDateInput';
import CustomButton from '@/components/@general/CustomButton';
import { usePathname } from 'next/navigation';

const AgenciesReportModal = ({ isOpen, modalCloseHandler }) => {
	const url = usePathname();
	const [urlState, setUrlState] = useState(url);

	useEffect(() => {
		setUrlState(url);
	}, [url]);

	const [loading, setLoading] = useState(false);
	const [date, setDate] = useState({
		startDate: moment()
			.subtract(1, 'month')
			.startOf('month')
			.format('YYYY-MM-DD'),
		endDate: moment().subtract(1, 'month').endOf('month').format('YYYY-MM-DD'),
	});
	const onContinue = async () => {
		setLoading(true);
		let buffer;
		if (urlState.startsWith('/dashboard') || urlState.startsWith('/users')) {
			buffer = await networkRequest({
				method: 'GET',
				url: `agencies/sales-statement?startDate=${date.startDate}&endDate=${
					date.endDate
				}&timezone=${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
				responseType: 'arraybuffer',
				loadingMessage: 'Generating report...',
			});
		}
		if (urlState.startsWith('/wholesaler/') || urlState.startsWith('/users/')) {
			buffer = await networkRequest({
				method: 'GET',
				url: `wholesellers/sales-statement?startDate=${
					date.startDate
				}&endDate=${date.endDate}&timezone=${
					Intl.DateTimeFormat().resolvedOptions().timeZone
				}`,
				responseType: 'arraybuffer',
				loadingMessage: 'Generating report...',
			});
		}
		setLoading(false);
		if (buffer?.error) return;
		const blob = new Blob([buffer], {
			type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
		});
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'sales-statement.xlsx';
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
		modalCloseHandler();
	};

	const isFormValid = () => {
		if (!date.startDate || !date.endDate) return false;
		if (moment(date.endDate).isBefore(moment(date.startDate))) return false;
		return true;
	};

	return (
		<Dialog
			open={isOpen}
			onClose={modalCloseHandler}
			fullWidth
			maxWidth='xs'
		>
			<div className='px-6 py-4 border-b border-gray-200'>
				<h2 className='text-xl font-semibold text-gray-800 mb-0'>
					Select date to generate report
				</h2>
			</div>
			<div className='px-6 py-4'>
				<CustomDateInput
					label='Start Date'
					value={date.startDate}
					max={moment().format('YYYY-MM-DD')}
					onChange={(e) => setDate({ ...date, startDate: e })}
					clearable
				/>
				<div className='mt-3' />
				<CustomDateInput
					label='End Date'
					value={date.endDate}
					min={moment(date.startDate).format('YYYY-MM-DD')}
					max={moment().format('YYYY-MM-DD')}
					onChange={(e) => setDate({ ...date, endDate: e })}
					clearable
				/>
			</div>
			<div className='flex justify-end px-6 py-4 border-t border-gray-200'>
				<button
					onClick={modalCloseHandler}
					className='px-4 py-2 mr-2 text-sm font-medium text-gray-600 bg-gray-200 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500'
				>
					Cancel
				</button>
				<div className='w-[30%]'>
					<CustomButton
						label='Generate'
						type='secondary-thin'
						disabled={!isFormValid()}
						loading={loading}
						onClick={onContinue}
					/>
				</div>
			</div>
		</Dialog>
	);
};

export default AgenciesReportModal;
