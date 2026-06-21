import networkRequest from '../../utilities/networkRequest';

export const GET_CURRENT_WHOLESELLER = 'GET_CURRENT_WHOLESELLER';
export const GET_ALL_WHOLESELLERS = 'GET_ALL_WHOLESELLERS';

export const getCurrentWholeSeller = () => {
	return async (dispatch) => {
		const { user, wholesellerAdmin } = await networkRequest({
			method: 'GET',
			url: 'wholesellers/me',
		});

		if (user && typeof window !== 'undefined') {
			localStorage.setItem('currentUser', JSON.stringify({ user }));
			user.wholesellerAdmin = wholesellerAdmin;
		}
		dispatch({
			type: GET_CURRENT_WHOLESELLER,
			payload: user,
		});
	};
};

export const getAllWholeSellers = () => {
	return async (dispatch) => {
		const { wholesellers, wholeSalerAdmins } = await networkRequest({
			method: 'GET',
			url: 'cvn-admins/wholesellers',
		});

		dispatch({
			type: GET_ALL_WHOLESELLERS,
			payload: {wholesellers, wholeSalerAdmins},
		});
	};
};
