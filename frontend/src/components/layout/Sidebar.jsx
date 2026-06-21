import { NAV_LINKS } from '@/exports';
import { useRouter } from 'next/navigation';
import React from 'react';
import NavLink from './NavLink';
import { useSelector } from 'react-redux';
import SidebarNavLink from './SidebarNavLink';

const Sidebar = ({ children }) => {
	const router = useRouter();

	const currentUser = useSelector((state) => state.userReducer.currentUser);

	const logOut = () => {
		if (typeof window !== 'undefined') {
			localStorage.clear();
			router.push('/log-in');
			window.location.reload();
		}
	};

	return (
		<div className='p-3 h-100 flex flex-col justify-between'>
			<div>
				<div className='flex flex-col items-start space-y-1 bg-gray-200 p-4 rounded mb-5'>
					<p className='text-blue-800 text-sm m-0'>
						Credit:
						<span className='font-[700]'>
							{' '}
							AED {currentUser?.agency?.credit}
						</span>
					</p>
					<p className='text-blue-800  text-sm m-0'>
						Outstanding:<span className='font-[700]'> AED 1000</span>
					</p>
				</div>
				{NAV_LINKS.map((navlink) => {
					if (navlink.allowFor.includes(currentUser?.permission))
						return (
							<SidebarNavLink
								title={navlink.title}
								href={navlink.href}
								sublinks={navlink.sublinks}
							/>
						);
					else return null;
				})}
			</div>
			<SidebarNavLink
				title='Log out'
				actionOnClick={logOut}
			/>
		</div>
	);
};

export default Sidebar;
