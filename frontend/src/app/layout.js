'use client';
import '@fortawesome/fontawesome-free/css/all.min.css'; // Import Font Awesome CSS
import 'bootstrap/dist/css/bootstrap.css';
import './globals.css';

import GlobalCalls from '@/components/@general/GlobalCalls';
import AllModalsRoot from '@/modals';
import { configureStore } from '@reduxjs/toolkit';
import { Inter, Outfit } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { Provider } from 'react-redux';
import allReducers from '../redux/reducers';

const inter = Inter({ subsets: ['latin'] });

const outfit = Outfit({
	subsets: ['latin'],
	weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
	variable: '--font-outfit',
});

const store = configureStore({
	reducer: allReducers,
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: false,
		}),
});

export default function RootLayout({ children }) {
	return (
		<html lang='en'>
			<title>CoverNomads</title>
			<body className={outfit.className}>
				<Provider store={store}>
					{typeof window !== 'undefined' &&
						localStorage.getItem('accessToken') && <GlobalCalls />}
					<AllModalsRoot />
					{children}
					<Toaster
						position='bottom-center'
						toastOptions={{
							style: {
								borderRadius: '10px',
								background: '#333',
								color: '#fff',
							},
							duration: 7000,
						}}
					/>
				</Provider>
			</body>
		</html>
	);
}
