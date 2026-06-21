import networkRequest from '../../utilities/networkRequest';

export const GET_CURRENT_CVN_ADMIN = 'GET_CURRENT_CVN_ADMIN';
export const GET_ALL_CVN_ADMINS = 'GET_ALL_CVN_ADMINS';

export const getCurrentCvnAdmin = () => {
	return async (dispatch) => {
		const { cvnAdmin } = await networkRequest({
			method: 'GET',
			url: 'cvn-admins/me',
		});

		if (cvnAdmin && typeof window !== 'undefined')
			localStorage.setItem('currentUser', JSON.stringify({ cvnAdmin }));
		dispatch({
			type: GET_CURRENT_CVN_ADMIN,
			payload: cvnAdmin,
		});
	};
};

// export const getAllCVNAdmins = () => {
// 	return async (dispatch) => {
// 		const { user } = await networkRequest({
// 			method: 'GET',
// 			url: 'cvn-admins',
// 		});

// 		dispatch({
// 			type: GET_ALL_CVN_ADMINS,
// 			payload: user,
// 		});
// 	};
// };
