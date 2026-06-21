import React from 'react';

const CustomSwitch = ({ label, value, onChange }) => {
	return (
		<div
			className='inline-flex items-center cursor-pointer'
			onClick={onChange}
		>
			<div
				className={`relative inline-block w-16 h-8 transition duration-200 ease-in-out rounded-full ${
					value ? 'bg-orange-500' : 'bg-gray-300'
				}`}
			>
				<span
					className={`absolute left-1 top-1 w-6 h-6 bg-white rounded-full shadow-md transform transition duration-200 ease-in-out ${
						value ? 'translate-x-8' : 'translate-x-0'
					}`}
				></span>
			</div>
			<label className='block text-gray-500 text-xs font-medium uppercase ml-2 cursor-pointer select-none'>
				{label}
			</label>
		</div>
	);
};

export default CustomSwitch;
