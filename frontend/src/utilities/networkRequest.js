import axios from 'axios';
import { toast } from 'react-hot-toast';

//@params  method: string, url: string, body: object, auth: boolean
const networkRequest = async ({
	headers,
	method,
	url,
	responseType,
	body,
	auth = true,
	loadingStateSetter,
	loadingMessage,
	successMessage,
	onSuccess,
	onError,
}) => {
	let toastId;

	const BASE_URL = process.env.NEXT_PUBLIC_SERVER_URL;

	if (!auth) {
		try {
			if (loadingMessage) toastId = toast.loading(loadingMessage);
			if (loadingStateSetter) loadingStateSetter(true);
			let baseURL = url?.startsWith('https://') ? url : `${BASE_URL}${url}`;
			
			const response = await axios({
				method: method,
				url: url?.startsWith('https://') ? url : `${BASE_URL}${url}`,
				data: body,
				...(responseType && { responseType }),
			});
			
			if (toastId || successMessage)
				toast.success(successMessage ? successMessage : 'Successful!', {
					id: toastId,
				});
			if (onSuccess) onSuccess(response.data);
			if (loadingStateSetter) loadingStateSetter(false);
			return response.data;
		} catch (error) {
			toast.error(
				error?.response?.data?.msg
					? error?.response?.data?.msg
					: 'Something went wrong!',
				{
					id: toastId,
				}
			);
			if (onError) onError(error?.response?.data);
			if (loadingStateSetter) loadingStateSetter(false);
			return { error: true, errorData: error };
		}
	} else {
		
		if (typeof window === 'undefined') return;
		const accessToken = localStorage.getItem('accessToken');
		if (accessToken) {
		
			try {

				if (loadingMessage) toastId = toast.loading(loadingMessage);
				if (loadingStateSetter) loadingStateSetter(true);
				
				const response = await axios({
					method: method,
					headers: {
						Authorization: `Bearer ${accessToken}`,
						...(headers && { ...headers }),
					},
					url: url?.startsWith('https://') ? url : `${BASE_URL}${url}`,
					data: body,
					...(responseType && { responseType }),
				});
				
				if (toastId || successMessage)
					toast.success(successMessage ? successMessage : 'Successful!', {
						id: toastId,
					});
				if (onSuccess) onSuccess(response.data);
				if (loadingStateSetter) loadingStateSetter(false);
				return response.data;
			} catch (error) {
				if (error?.response?.status == 401 || error?.response?.status == 403) {
					localStorage.clear();
					window.location.reload();
					toast.error('Session expired!!');
					return;
				}

				toast.error(
					error?.response?.data?.msg
						? error?.response?.data?.msg
						: 'Something went wrong!',
					{
						id: toastId,
					}
				);
				if (onError) onError(error?.response?.data);
				if (loadingStateSetter) loadingStateSetter(false);
				return { error: true, errorData: error };
			}
		}
	}
};

export default networkRequest;
