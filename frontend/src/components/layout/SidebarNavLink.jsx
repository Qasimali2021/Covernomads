import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const SidebarNavLink = ({ title, href, actionOnClick, sublinks }) => {
	const router = useRouter();
	const pathname = usePathname();
	const dropdownRef = useRef(null);
	const active = pathname.includes(href || sublinks?.[0].href);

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
				className='relative w-full mb-2'
			>
				<button
					className={`w-full cursor-pointer text-zinc font-[500] no-underline ${
						active ? 'text-white bg-orange-500' : 'text-zinc bg-gray-200'
					} rounded transition duration-100 ease-in-out p-2`}
					onClick={toggleDropdown}
				>
					{title}
					<i class='fa-solid fa-caret-down ml-2'></i>
				</button>
				<div
					className={`absolute ${
						isDropdownOpen ? 'block' : 'hidden'
					} bg-white py-2 mt-1 rounded shadow-lg w-48 z-10`}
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
			<div className='w-full mb-2'>
				<button
					className={`w-full cursor-pointer text-zinc font-[500] no-underline ${
						active ? 'text-white bg-orange-500' : 'text-zinc bg-gray-200'
					} rounded transition duration-100 ease-in-out p-2`}
					onClick={actionOnClick ? actionOnClick : () => router.push(href)}
				>
					{title}
				</button>
			</div>
		);
};

export default SidebarNavLink;
