import generateRandomString from '@/utilities/generateRandomString';
import React from 'react';

const CustomRadioButton = ({
	name,
	label,
	value,
	checked,
	disabled,
	defaultChecked,
	onChange,
}) => {
	const customId = generateRandomString(10);
	return (
		<div className='flex items-center ps-4 border border-gray-200 rounded dark:border-gray-700 mb-4'>
			<input
				id={customId}
				name={name}
				className='w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600'
				type='radio'
				defaultChecked={defaultChecked}
				value={value}
				checked={checked}
				onChange={onChange}
				disabled={disabled}
			/>
			<label
				htmlFor={customId}
				className='w-full py-4 ms-2 block text-gray-500 text-xs font-medium uppercase cursor-pointer select-none'
			>
				{label}
			</label>
		</div>
	);
};

export default CustomRadioButton;
