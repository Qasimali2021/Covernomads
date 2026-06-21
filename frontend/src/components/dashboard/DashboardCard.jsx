import Link from 'next/link';

const DashboardCard = ({ iconClass, title, text, href }) => {
	return (
		<Link
			href={href}
			style={{ textDecoration: 'none' }}
		>
			<div className='cursor-pointer bg-white rounded-xl border-1 border-gray-200 hover:border-orange-500 overflow-hidden transition duration-200 ease-in-out mb-3'>
				<div className='p-6'>
					<div className='flex justify-center mb-4'>
						<i className={`fas ${iconClass} text-[70px] text-gray-600`}></i>
					</div>
					<h2 className='text-center text-2xl font-bold text-gray-800 mb-4'>
						{title}
					</h2>
					<p className='text-gray-600 text-center'>{text}</p>
				</div>
			</div>
		</Link>
	);
};

export default DashboardCard;
