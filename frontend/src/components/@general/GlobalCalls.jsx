'use client';
import { getCurrentUser } from '@/redux/actions/user.actions';
import { getCurrentWholeSeller } from '@/redux/actions/wholeseller.actions';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';
import { getCurrentCvnAdmin } from '@/redux/actions/cvnadmin.actions';

const GlobalCalls = () => {
	const dispatch = useDispatch();
	const url = usePathname();

	//global calls
	useEffect(() => {
		if (typeof window == 'undefined' || !localStorage.getItem('accessToken'))
			return;
		if (url.startsWith('/wholesaler/')) {
			dispatch(getCurrentWholeSeller());
		} else if (url.startsWith('/dashboard') || url.startsWith('/users/')) {
			dispatch(getCurrentUser());
		} else {
			dispatch(getCurrentCvnAdmin());
		}
	}, [window]);

	return null;
};

export default GlobalCalls;
