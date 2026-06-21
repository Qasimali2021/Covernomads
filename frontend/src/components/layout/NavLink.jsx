import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const NavLink = ({ title, href, actionOnClick, sublinks }) => {
	const router = useRouter();
	const dropdownRef = useRef(null);

	const [isDropdownOpen, setIsDropdownOpen] = useState(false);

	const toggleDropdown = () => {
		setIsDropdownOpen(!isDropdownOpen);
	};

	const handleClickOutside = (event) => {
		if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
			setIsDropdownOpen(false);
		}
	};

	useEffect(() => {
		document.addEventListener('click', handleClickOutside);
		return () => {
			document.removeEventListener('click', handleClickOutside);
		};
	}, []);

	if (sublinks)
		return (
			<div
				ref={dropdownRef}
				className='relative'
			>
				<button
					className='text-white font-[500] no-underline hover:bg-orange-500 px-2 py-1 rounded transition duration-100 ease-in-out'
					onClick={toggleDropdown}
				>
					{title}
					<i class='fa-solid fa-caret-down ml-2'></i>
				</button>
				<div
					className={`absolute ${
						isDropdownOpen ? 'block' : 'hidden'
					} bg-white py-2 mt-1 rounded shadow-lg w-48`}
				>
					{sublinks?.map((sublink) => {
						return (
							<a
								onClick={() => router.push(sublink.href)}
								className='cursor-pointer block no-underline text-black font-[600] px-4 py-2 hover:bg-gray-200'
							>
								{sublink?.title}
							</a>
						);
					})}
				</div>
			</div>
		);
	else
		return (
			<a
				className='cursor-pointer text-white font-[500] no-underline hover:bg-orange-500 px-2 py-1 rounded transition duration-100 ease-in-out'
				onClick={actionOnClick ? actionOnClick : () => router.push(href)}
			>
				{title}
			</a>
		);
};

export default NavLink;
