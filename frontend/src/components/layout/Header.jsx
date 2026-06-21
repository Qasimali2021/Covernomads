import { CVN_NAV_LINKS, NAV_LINKS, WHOLE_SELLER_NAV_LINKS } from '@/exports';
import { useRouter, usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import NavLink from './NavLink';
import { useDispatch, useSelector } from 'react-redux';
import { Drawer, IconButton, useMediaQuery, useTheme } from '@mui/material';
import Sidebar from './Sidebar';
import { reportModal } from '@/redux/actions/modal.actions';

const Header = ({ children }) => {
	const dispatch = useDispatch();
	const router = useRouter();
	const theme = useTheme();
	const isMediumScreen = useMediaQuery(theme.breakpoints.down('md'));
	const container =
		window !== undefined ? () => window.document.body : undefined;

	const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

	const currentURL = usePathname();

	let currentUser = {};
	let role = '';
	if (
		currentURL === '/dashboard' ||
		currentURL === '/users/create' ||
		currentURL === '/users/me' ||
		currentURL === '/users' ||
		currentURL === '/issue-policy' ||
		currentURL === '/policies' ||
		currentURL === '/credit-history' ||
		currentURL.startsWith('/users/')
	) {
		currentUser = useSelector((state) => state.userReducer.currentUser);
		role = 'users';
	} else if (
		currentURL === '/wholesaler/dashboard' ||
		currentURL === '/wholesaler/agency/create' ||
		currentURL === '/wholesaler/agency/me' ||
		currentURL === '/wholesaler/agency' ||
		currentURL === '/wholesaler/me' ||
		currentURL === '/wholesaler/issue-policy' ||
		currentURL === '/wholesaler/policies' ||
		currentURL === '/wholesaler/credit-history' ||
		currentURL.startsWith('/wholesaler/agency/')
	) {
		currentUser = useSelector(
			(state) => state.wholesellerReducer.currentWholeSeller
		);
		role = 'wholesaler';
	} else if (
		currentURL === '/admin/dashboard' ||
		currentURL === '/admin/wholesaler' ||
		currentURL === '/admin/wholesaler/create' ||
		currentURL === '/admin/agency/create' ||
		currentURL === '/admin/issue-policy' ||
		currentURL === '/admin/policies' ||
		currentURL.startsWith('/admin/')
	) {
		currentUser = useSelector((state) => state.adminReducer.currentUser);
		role = 'admin';
	} else null;

	const logOut = () => {
		if (typeof window !== 'undefined') {
			localStorage.clear();
			router.push('/log-in');
			window.location.reload();
		}
	};

	const openReportModal = () => {
		dispatch(reportModal({ isOpen: true }));
	};

	const openMyProfile = () => {
		router.push(`/${role}/me`);
	};

	const handleDrawerToggle = () => {
		setMobileDrawerOpen((prevState) => !prevState);
	};
	const showAmount = () => {
		if (currentUser?.agency) {
			if (currentUser?.agency?.isCreditApplicable) {
				return currentUser?.agency?.credit;
			} else {
				return currentUser?.agency?.balance;
			}
		} else if (currentUser?.wholesellerAdmin) {
			if (currentUser?.wholesellerAdmin?.wholeseller?.isCreditApplicable) {
				return currentUser?.wholesellerAdmin?.wholeseller.credit;
			} else {
				return currentUser?.wholesellerAdmin?.wholeseller.balance;
			}
		}
	};
	const showMaxBalanceAmount = () => {
		if (currentUser?.agency) {
			if (currentUser?.agency?.isCreditApplicable) {
				return currentUser?.agency?.credit;
			} else {
				return currentUser?.agency?.maxBalance;
			}
		} else if (currentUser?.wholesellerAdmin) {
			if (currentUser?.wholesellerAdmin?.wholeseller?.isCreditApplicable) {
				return currentUser?.wholesellerAdmin?.wholeseller.credit;
			} else {
				return currentUser?.wholesellerAdmin?.wholeseller.maxBalance;
			}
		}
	};
	const getAmountLabel = () => {
		if (currentUser?.agency) {
			if (currentUser?.agency?.isCreditApplicable) {
				return 'Credit';
			} else {
				return 'Balance';
			}
		} else if (currentUser?.wholesellerAdmin) {
			if (currentUser?.wholesellerAdmin?.wholeseller?.isCreditApplicable) {
				return 'Credit';
			} else {
				return 'Balance';
			}
		}
	};
	return (
		<header className='bg-blue-800 py-3 shadow-md mb-4'>
			{!isMediumScreen ? (
				<div className='mx-4 flex items-center justify-between'>
					<div className='flex items-center space-x-4'>
						<i
							className='fas cursor-pointer fa-user-circle text-white text-3xl'
							onClick={openMyProfile}
						></i>
						<div
							className='cursor-pointer'
							onClick={openMyProfile}
						>
							<span className='text-white text-md font-medium'>
								Hi, {currentUser?.firstName}
							</span>
							<p className='text-white text-sm font-[700] m-0'>
								{currentUser?.agency?.name}
							</p>
						</div>
						<div className='h-8 border-l border-white'></div>
						{!currentURL.startsWith('/admin/') && (
							<>
								<div className='flex flex-col items-start space-y-1'>
									<p className='text-white text-sm m-0'>
										{getAmountLabel()}:{' '}
										<span className='font-[700]'>{showAmount()} AED </span>
									</p>
									{/* <p className='text-white text-sm m-0'>
										Outstanding:<span className='font-[700]'> AED 1000</span>
										</p> */}
								</div>
								<div className='h-8 border-l border-white'></div>
								{getAmountLabel() !== 'Credit' && (
									<>
										<div className='flex flex-col items-start space-y-1'>
											<p className='text-white text-sm m-0'>
												Max. Allowed:{' '}
												<span className='font-[700]'>
													{showMaxBalanceAmount()} AED{' '}
												</span>
											</p>
											{/* <p className='text-white text-sm m-0'>
										Outstanding:<span className='font-[700]'> AED 1000</span>
										</p> */}
										</div>
										<div className='h-8 border-l border-white'></div>
									</>
								)}
							</>
						)}
					</div>
					<nav className='flex space-x-4'>
						{role &&
							role == 'users' &&
							NAV_LINKS.map((navlink) => {
								if (navlink.allowFor.includes(currentUser?.permission))
									return (
										<NavLink
											title={navlink.title}
											href={navlink.href}
											sublinks={navlink.sublinks}
										/>
									);
								else return null;
							})}
						{role &&
							role == 'wholesaler' &&
							WHOLE_SELLER_NAV_LINKS.map((navlink) => {
								return (
									<NavLink
										title={navlink.title}
										href={navlink.href}
										sublinks={navlink.sublinks}
									/>
								);
							})}
						{role &&
							role == 'admin' &&
							CVN_NAV_LINKS.map((navlink) => {
								// if (navlink.allowFor.includes(currentUser?.permission))
								return (
									<NavLink
										title={navlink.title}
										href={navlink.href}
										sublinks={navlink.sublinks}
									/>
								);
								// else return null;
							})}

						<NavLink
							title='Report'
							actionOnClick={openReportModal}
						/>
						<NavLink
							title='Log out'
							actionOnClick={logOut}
						/>
					</nav>
				</div>
			) : (
				<div className='ml-1 mr-3 flex items-center justify-between'>
					<IconButton onClick={handleDrawerToggle}>
						<i className='fas fa-bars text-white text-3xl' />
					</IconButton>
					<div className='flex items-center space-x-4'>
						<div
							className='cursor-pointer'
							onClick={openMyProfile}
						>
							<span className='text-white text-md font-medium'>
								Hi, {currentUser?.firstName}
							</span>
							<p className='text-white text-sm font-[700] m-0'>
								{currentUser?.agency?.name}
							</p>
						</div>
						<i
							className='fas cursor-pointer fa-user-circle text-white text-3xl'
							onClick={openMyProfile}
						></i>
					</div>
				</div>
			)}
			<Drawer
				container={container}
				variant='temporary'
				open={mobileDrawerOpen}
				onClose={handleDrawerToggle}
				ModalProps={{
					keepMounted: true,
					disableScrollLock: true,
				}}
				sx={{
					'& .MuiDrawer-paper': {
						boxSizing: 'border-box',
						width: 240,
						margin: '10px 0 10px 10px',
						borderRadius: '10px',
						top: '75px',
						height: 'calc(100% - 95px)',
					},
					'& .MuiModal-backdrop': {
						top: '78px',
					},
					'& .MuiDrawer-elevation': {
						boxSizing: 'border-box',
						width: 240,
						margin: '10px 0 10px 10px',
						borderRadius: '10px',
					},
					top: '75px',
				}}
			>
				<Sidebar closeSidebar={() => setMobileDrawerOpen(false)} />
			</Drawer>
		</header>
	);
};

export default Header;
