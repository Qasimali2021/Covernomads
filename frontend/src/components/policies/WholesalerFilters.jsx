import React, { useEffect, useState } from 'react';
import Input from '../@general/Input';
import Select from 'react-select';
import networkRequest from '@/utilities/networkRequest';

const WholesalerFilters = ({ filters, setFilters, currentUser }) => {
	const [agencies, setAgencies] = useState([]);
	const getUserAgents = async () => {
		const res = await networkRequest({
			method: 'GET',
			url: `agencies/1`,
		});
		setAgencies(res?.agencies);
	};
	useEffect(() => {
		getUserAgents();
	}, []);

	const changeHandler = (e) => {
		const { name, value } = e?.target;
		setFilters({ ...filters, [name]: value });
	};

	return (
		<div className='row mb-3'>
			<div className='col-md-3'>
				<Input
					name='number'
					label='Policy Number'
					value={filters?.number}
					onChange={changeHandler}
					maxLength={30}
				/>
			</div>
			<div className='col-md-3'>
				<Input
					name='leadFirstName'
					label='Policy holder - First name'
					value={filters?.leadFirstName}
					onChange={changeHandler}
				/>
			</div>
			<div className='col-md-3'>
				<Input
					name='leadLastName'
					label='Policy holder - Last name'
					value={filters?.leadLastName}
					onChange={changeHandler}
				/>
			</div>
			<div className='col-md-3'>
				<label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
					Product Code
				</label>
				<Select
					classNamePrefix='react-select-container'
					options={[
						{
							label: 'OTBSLV',
							value: 'OTBSLV',
						},
						{
							label: 'OTBGLD',
							value: 'OTBGLD',
						},
						{
							label: 'OTBPLT',
							value: 'OTBPLT',
						},
					]}
					value={filters?.productCode}
					onChange={(e) =>
						changeHandler({
							target: { name: 'productCode', value: e },
						})
					}
					isClearable
				/>
			</div>
			<div className='col-md-3'>
				<label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
					Agency
				</label>
				<Select
					classNamePrefix='react-select-container'
					options={[
						{ label: 'Select All', value: 'all' },
						...(agencies?.map((agency) => ({
							label: agency?.name,
							value: agency?.agencyId,
						})) || []),
					]}
					value={filters?.agency}
					onChange={(e) =>
						changeHandler({
							target: { name: 'agencyId', value: e.value },
						})
					}
					isClearable
				/>
			</div>
			<div className='col-md-3 mb-4'>
				<label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
					Status
				</label>
				<Select
					classNamePrefix='react-select-container'
					options={[
						{
							label: 'Confirmed',
							value: 'confirmed',
						},
						{
							label: 'Cancelled',
							value: 'cancelled',
						},
					]}
					value={filters?.status}
					onChange={(e) =>
						changeHandler({
							target: { name: 'status', value: e },
						})
					}
					isClearable
				/>
			</div>
		</div>
	);
};

export default WholesalerFilters;
