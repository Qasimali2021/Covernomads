const CustomButton = ({
	type = 'primary',
	label,
	iconClass,
	iconPosition = 'start',
	loading,
	disabled,
	onClick,
}) => {
	if (type == 'primary')
		return (
			<button
				onClick={onClick}
				disabled={disabled || loading}
				className='w-full bg-blue-800 hover:bg-blue-900 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-md shadow-lg transition duration-300 ease-in-out flex items-center justify-center'
			>
				{!loading && iconClass && iconPosition == 'start' && (
					<i className={`fas ${iconClass} mr-2`}></i>
				)}
				{loading ? (
					<i className='fas fa-spinner fa-spin mr-2 text-[24px]'></i>
				) : (
					label
				)}
				{!loading && iconClass && iconPosition == 'end' && (
					<i className={`fas ${iconClass} ml-3`}></i>
				)}
			</button>
		);
	else if (type == 'secondary')
		return (
			<button
				onClick={onClick}
				disabled={disabled || loading}
				className='w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-md shadow-lg transition duration-300 ease-in-out flex items-center justify-center'
			>
				{!loading && iconClass && iconPosition == 'start' && (
					<i className={`fas ${iconClass} mr-2`}></i>
				)}
				{loading ? (
					<i className='fas fa-spinner fa-spin mr-2 text-[24px]'></i>
				) : (
					label
				)}
				{!loading && iconClass && iconPosition == 'end' && (
					<i className={`fas ${iconClass} ml-3`}></i>
				)}
			</button>
		);
	else if (type == 'secondary-thin')
		return (
			<button
				onClick={onClick}
				disabled={disabled || loading}
				className='w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-md shadow-lg transition duration-300 ease-in-out flex items-center justify-center'
			>
				{!loading && iconClass && iconPosition == 'start' && (
					<i className={`fas ${iconClass} mr-2`}></i>
				)}
				{loading ? (
					<i className='fas fa-spinner fa-spin mr-2 text-[24px]'></i>
				) : (
					label
				)}
				{!loading && iconClass && iconPosition == 'end' && (
					<i className={`fas ${iconClass} ml-3`}></i>
				)}
			</button>
		);
	else if (type == 'gray-thin')
		return (
			<button
				onClick={onClick}
				disabled={disabled || loading}
				className='w-full bg-gray-400 hover:bg-gray-500 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-md shadow-lg transition duration-300 ease-in-out flex items-center justify-center'
			>
				{!loading && iconClass && iconPosition == 'start' && (
					<i className={`fas ${iconClass} mr-2`}></i>
				)}
				{loading ? (
					<i className='fas fa-spinner fa-spin mr-2 text-[24px]'></i>
				) : (
					label
				)}
				{!loading && iconClass && iconPosition == 'end' && (
					<i className={`fas ${iconClass} ml-3`}></i>
				)}
			</button>
		);
};

export default CustomButton;
