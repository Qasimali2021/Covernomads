'use client';
import Loader from '@/components/@general/Loader';
import Header from '@/components/layout/Header';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

const WholeSellerLayout = ({ children }) => {
	const router = useRouter();

	const currentUser = useSelector(
		(state) => state.wholesellerReducer.currentWholeSeller
	);
	console.log(currentUser);
	useEffect(() => {
		if (
			router &&
			typeof window !== 'undefined' &&
			!localStorage.getItem('accessToken')
		)
			router.push('/log-in');
	}, [router]);

	return (
		<Loader renderChildren={currentUser}>
			<div className='w-full h-full'>
				<Header />
				<div className='container mt-5 mb-5'>{children}</div>
			</div>
		</Loader>
	);
};

export default WholeSellerLayout;
