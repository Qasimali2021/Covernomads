'use client';
import Loader from '@/components/@general/Loader';
import Header from '@/components/layout/Header';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';

const CVNAdminLayout = ({ children }) => {
	const router = useRouter();

	const currentUser = useSelector((state) => state.adminReducer.currentUser);

	console.log('layout:', currentUser);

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

export default CVNAdminLayout;
