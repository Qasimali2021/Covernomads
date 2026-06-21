import '@fortawesome/fontawesome-free/css/all.min.css'; // Import Font Awesome CSS
import moment from 'moment';
import { useState } from 'react';
import toast from 'react-hot-toast';

const Input = ({
	type = 'text',
	name,
	label,
	sublabel,
	placeholder,
	value,
	disabled,
	onChange,
	iconClass,
	options,
	min,
	max,
	required,
	regex,
	maxLength,
	inputClasses,
	selectClasses,
	id,
	infoMsg,
	accept,
}) => {
	const handleChange = (event) => {
		const inputValue = event.target.value;
		if (maxLength && inputValue?.length > maxLength) return;
		if (regex && inputValue != '') {
			const regexExp = new RegExp(regex);
			const splitInputValue = inputValue.split(/\s+/);
			const filteredInputValue = splitInputValue.filter((word) => word != '');
			const joinedInputValue = filteredInputValue.join(' ');
			if (regexExp.test(joinedInputValue)) onChange(event);
		} else onChange(event);
	};
	const [hover, setHover] = useState(false);

	return (
		<div className='w-full mb-4'>
			<div className='flex justify-between'>
				<label
					htmlFor='input-field'
					className='flex text-gray-500 text-xs font-medium uppercase mb-2'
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

			<div className='relative'>
				{iconClass && (
					<span className='absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none'>
						<i className={`fas ${iconClass} text-gray-400`}></i>
					</span>
				)}
				{type == 'select' ? (
					<select
						name={name}
						disabled={disabled}
						className={`${selectClasses} w-full p-3 border bg-white border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition duration-200 ease-in-out`}
						value={value}
						onChange={onChange}
					>
						<option
							value={null}
							disabled
							selected
						>
							{placeholder}
						</option>
						{options?.map((option, index) => (
							<option
								key={index}
								value={option?.value}
							>
								{option?.label}
							</option>
						))}
					</select>
				) : type == 'textarea' ? (
					<textarea
						name={name}
						disabled={disabled}
						min={min}
						max={max}
						required={required}
						className={`w-full ${
							iconClass ? 'pl-11 pt-3 pr-3 pb-3' : 'p-3'
						} border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-200 transition duration-200 ease-in-out`}
						placeholder={placeholder}
						value={value}
						onChange={handleChange}
					/>
				) : type == 'file' ? (
					<input
						name={name}
						type={type}
						required={required}
						className=''
						// value={value}
						accept={accept}
						onChange={onChange}
						// placeholder={placeholder}
					/>
				) : (
					<input
						name={name}
						type={type}
						disabled={disabled}
						min={min}
						max={max}
						id={id}
						required={required}
						className={`${inputClasses} w-full ${
							iconClass ? 'pl-11 pt-3 pr-3 pb-3' : 'p-3'
						} border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-200 transition duration-200 ease-in-out`}
						placeholder={placeholder}
						value={value}
						onChange={handleChange}
					/>
				)}
			</div>
		</div>
	);
};

export default Input;
