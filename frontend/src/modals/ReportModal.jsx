import CustomButton from '@/components/@general/CustomButton';
import CustomDateInput from '@/components/@general/CustomDateInput';
import Input from '@/components/@general/Input';
import { getAllWholeSellers } from '@/redux/actions/wholeseller.actions';
import networkRequest from '@/utilities/networkRequest';
import Dialog from '@mui/material/Dialog';
import moment from 'moment';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
const ReportModal = ({ isOpen, modalCloseHandler }) => {
	const url = usePathname();
	
	const dispatch = useDispatch();
	const [urlState, setUrlState] = useState(url);
	const [agencies, setAgencies] = useState([]);
	const [partners, setPartners] = useState(false);

	const wholesellers = useSelector(
		(state) => state.wholesellerReducer.wholesellers?.wholeSalerAdmins
	);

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
		if (urlState.startsWith('/wholesaler')) {
			buffer = await networkRequest({
				method: 'GET',
				url: `wholesellers/sales-statement?startDate=${
					date.startDate
				}&endDate=${date.endDate}&timezone=${
					Intl.DateTimeFormat().resolvedOptions().timeZone
				}&agencyId=${formState.agency}`,
				responseType: 'arraybuffer',
				loadingMessage: 'Generating report...',
			});
		} else if (urlState.startsWith('/admin')) {
			console.log('Admin else if started');
			buffer = await networkRequest({
				method: 'GET',
				url: `cvn-admins/sales-statement?startDate=${date.startDate}&endDate=${
					date.endDate
				}&timezone=${
					Intl.DateTimeFormat().resolvedOptions().timeZone
				}&agencyId=${formState.agency}&wholesellerId=${
					formState.wholeseller
				}&partners=${partners === 'partners'}`,
				responseType: 'arraybuffer',
				loadingMessage: 'Generating report...',
			});
		} else {
			buffer = await networkRequest({
				method: 'GET',
				url: `agencies/sales-statement?startDate=${date.startDate}&endDate=${
					date.endDate
				}&timezone=${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
				responseType: 'arraybuffer',
				loadingMessage: 'Generating report...',
			});
		}
		setLoading(false);
		if (buffer?.error) return;
		console.log('No Error in Buffer: ', buffer);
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
	const generateAdminReportTwo = async () => {
		setLoading(true);
		let buffer = await networkRequest({
			method: 'GET',
			url: `cvn-admins/sales-statement?startDate=${date.startDate}&endDate=${
				date.endDate
			}&timezone=${Intl.DateTimeFormat().resolvedOptions().timeZone}&agencyId=${
				formState.agency
			}&wholesellerId=${formState.wholeseller}&partners=${
				partners === 'partners'
			}&adminReportTwo=${true}`,
			responseType: 'arraybuffer',
			loadingMessage: 'Generating report...',
		});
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
	const [formState, setFormState] = useState({
		agency: '',
		wholeseller: '',
});

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFormState({ ...formState, [name]: value });
		console.log("Change Handler's formState.wholeseller: ",formState.wholeseller);
	};
	useEffect(() => {
		if (url.startsWith('/admin')) {
			dispatch(getAllWholeSellers());
		}
	}, []);
	useEffect(() => {
		setUrlState(url);
	}, [url]);

	useEffect(() => {
		console.log('start of useEffect');
		const getAgencies = async () => {
			console.log("this is outer urlState: ", urlState);
			if (urlState.startsWith('/admin') || urlState.startsWith('/wholesaler')) {
				console.log('If condition of useEffect becomes true');
				console.log("formState: ", formState.wholeseller);
				console.log('this is top urlSate: ', urlState);
				const { agencies } = await networkRequest({
					method: 'GET',
					url: `wholesellers/allagencies?wholesellerId=${formState.wholeseller}`,
				});
				console.log('middle urlState:', urlState);
				setAgencies(agencies);
				console.log("this is getAggency: ", agencies);

			}
		};
		console.log('lower urlState', urlState)
		console.log("url: ", url);
		console.log('This is formState: ', formState.wholeseller)
		if (urlState.startsWith('/admin') && formState.wholeseller) {
			getAgencies();
		} else if (urlState.startsWith('/wholesaler')) {
			getAgencies();
		}
	}, [formState]);
	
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
			{urlState.startsWith('/admin') && (
				<>
					<div className='px-6 pt-4'>
						<Input
							name='partners'
							type='select'
							label='Issued By'
							placeholder='Select any'
							options={[
								// { label: 'All', value: 'all' },
								{ label: 'Agency', value: 'agency' },
								{ label: 'Partners', value: 'partners' },
							]}
							value={partners}
							onChange={(e) => setPartners(e.target.value)}
						/>
					</div>
					<div className='px-6 pt-4'>
						<Input
							name='wholeseller'
							type='select'
							label='Select Whole Seller'
							placeholder='Select any'
							options={[
								{ label: 'Select All', value: 'all' },
								...(wholesellers?.map((wholeseller) => ({
									label: wholeseller?.username,
									value: wholeseller?._id,
								})) || []),
							]}
							value={formState?.wholeseller}
							onChange={changeHandler}
							disabled={partners === 'partners'}
						/>
					</div>
				</>
			)}
			{urlState.startsWith('/wholesaler/') || urlState.startsWith('/admin/') ? (
				<>
					<div className='px-6'>
						<Input
							name='agency'
							type='select'
							label='Select Agency'
							// selectClasses='w-60 mt-3'
							placeholder='Select any agency'
							options={[
								{ label: 'Select All', value: 'all' },
								...(agencies?.map((agency) => ({
									label: agency.name,
									value: agency.agencyId,
								})) || []),
							]}
							value={formState?.agency}
							onChange={changeHandler}
							disabled={partners === 'partners'}
						/>
					</div>
				</>
			) : null}

			<div className='px-6 py-0'>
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
				{urlState.startsWith('/admin') && (
					<div className='ml-2 w-[30%]'>
						<CustomButton
							label='Report two'
							type='secondary-thin'
							disabled={!isFormValid()}
							loading={loading}
							onClick={generateAdminReportTwo}
						/>
					</div>
				)}
			</div>
		</Dialog>
	);
};

export default ReportModal;
