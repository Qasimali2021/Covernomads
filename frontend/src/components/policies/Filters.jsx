import React from 'react';
import Input from '../@general/Input';
import Select from 'react-select';
import { COUNTRIES } from '@/countriesList';
import CustomDateInput from '../@general/CustomDateInput';
import moment from 'moment';
import { useSelector } from 'react-redux';

const Filters = ({ filters, setFilters }) => {
	const allUsers = useSelector((state) => state.userReducer.allUsers);
	const currentUser = useSelector((state) => state.userReducer.currentUser);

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
			{/* <div className='col-md-3'>
				<label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
					Booking Agent
				</label>
				<Select
					classNamePrefix='react-select-container'
					options={allUsers?.map((user) => {
						return {
							label: user?.username,
							value: user?.userId,
						};
					})}
					value={filters?.createdBy}
					onChange={(e) =>
						changeHandler({
							target: { name: 'createdBy', value: e },
						})
					}
					isClearable
					isDisabled={currentUser.permission === 'STANDARD'}
				/>
			</div> */}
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
			{/* <div className='col-md-3'>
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
			</div> */}
			{/* <div className='col-md-3'>
				<label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
					From
				</label>
				<Select
					classNamePrefix='react-select-container'
					options={COUNTRIES.map((country) => {
						return {
							label: `${country.name} | ${country.code}`,
							value: country.code,
						};
					})}
					value={filters?.from}
					onChange={(e) =>
						changeHandler({
							target: { name: 'from', value: e },
						})
					}
				/>
			</div> */}
			{/* <div className='col-md-3'>
				<label className='block text-gray-500 text-xs font-medium uppercase mb-2'>
					To
				</label>
				<Select
					classNamePrefix='react-select-container'
					options={COUNTRIES.map((country) => {
						return {
							label: `${country.name} | ${country.code}`,
							value: country.code,
						};
					})}
					value={filters?.to}
					onChange={(e) =>
						changeHandler({
							target: { name: 'to', value: e },
						})
					}
					isClearable
				/>
			</div> */}

			{/* <div className='col-md-3'>
				<CustomDateInput
					label='Departure Date - Start'
					value={filters?.departureDateFrom}
					onChange={(e) =>
						changeHandler({
							target: { name: 'departureDateFrom', value: e },
						})
					}
					clearable
				/>
			</div> */}
			{/* <div className='col-md-3'>
				<CustomDateInput
					label='Departure Date - End'
					min={moment().format('YYYY-MM-DD')}
					value={filters?.departureDateTo}
					onChange={(e) =>
						changeHandler({
							target: { name: 'departureDateTo', value: e },
						})
					}
					clearable
				/>
			</div> */}
			{/* <div className='col-md-3'>
				<CustomDateInput
					label='Booking Date - Start'
					max={moment().format('YYYY-MM-DD')}
					value={filters?.bookingDateFrom}
					onChange={(e) =>
						changeHandler({
							target: { name: 'bookingDateFrom', value: e },
						})
					}
					clearable
				/>
			</div> */}
			{/* <div className='col-md-3'>
				<CustomDateInput
					label='Booking Date - End'
					max={moment().format('YYYY-MM-DD')}
					value={filters?.bookingDateTo}
					onChange={(e) =>
						changeHandler({
							target: { name: 'bookingDateTo', value: e },
						})
					}
					clearable
				/>
			</div> */}
		</div>
	);
};

export default Filters;
