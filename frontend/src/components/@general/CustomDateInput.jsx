import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import React, { useState } from 'react';
import dayjs from 'dayjs';
import moment from 'moment';

const CustomDateInput = ({
	label,
	format = 'DD/MM/YYYY',
	required,
	sublabel,
	value,
	onChange,
	min,
	infoMsg,
	max,
	clearable,
	views,
	disableFuture,
	disabled,
}) => {
	const [hover, setHover] = useState(false);
	return (
		<React.Fragment>
			<div className='flex justify-between'>
				<label
					htmlFor='input-field'
					className='block text-gray-500 text-xs font-medium uppercase'
				>
					{label}
					{required && <span className='text-red-500 text-[16px] ml-2'>*</span>}
					{infoMsg && (
						<span className=''>
							<i
								className='fas fa-info-circle text-blue-500 cursor-pointer pl-2 relative group'
								onMouseEnter={() => {
									setHover(true);
								}}
								onMouseLeave={() => {
									setHover(false);
								}}
							/>

							<div
								className={` ${
									hover ? 'opacity-1' : 'opacity-0'
								} absolute z-50 w-max bg-white text-gray-500 text-xs font-medium rounded-md h-auto shadow-md
							 transition-opacity duration-300 px-4 py-2`}
							>
								{infoMsg}
							</div>
						</span>
					)}
				</label>
				<span className='block text-gray-500 text-xs font-medium uppercase ml-3 text-red-600'>
					{sublabel}
				</span>
			</div>
			<LocalizationProvider dateAdapter={AdapterDayjs}>
				<DemoContainer components={['DatePicker']}>
					<DatePicker
						format={format}
						value={value && dayjs(value)}
						onChange={(value) => {
							if (!value) onChange(null);
							else
								dayjs(value?.$d).isValid() &&
									onChange(moment(value.$d).format('YYYY-MM-DD'));
							// : onChange(null);
						}}
						minDate={min && dayjs(min)}
						maxDate={max && dayjs(max)}
						sx={{ width: '100%' }}
						slotProps={{ field: { clearable: clearable } }}
						views={views}
						disableFuture={disableFuture}
						disabled={disabled}
					/>
				</DemoContainer>
			</LocalizationProvider>
		</React.Fragment>
	);
};

export default CustomDateInput;
