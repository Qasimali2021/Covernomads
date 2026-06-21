import networkRequest from '../../utilities/networkRequest';

export const GET_ALL_AGENCIES = 'GET_ALL_AGENCIES';
export const GET_CURRENT_AGENCY = 'GET_CURRENT_AGENCY';

export const getCurrentUser = () => {
	return async (dispatch) => {
		const { user } = await networkRequest({
			method: 'GET',
			url: 'agency/me',
		});
		if (user && typeof window !== 'undefined')
			localStorage.setItem('currentUser', JSON.stringify({ user }));
		dispatch({
			type: GET_CURRENT_AGENCY,
			payload: user,
		});
	};
};
export const getAllAgencies = () => {
	return async (dispatch) => {
		const { agencies } = await networkRequest({
			method: 'GET',
			url: 'agencies/1',
		});

		dispatch({
			type: GET_ALL_AGENCIES,
			payload: agencies,
		});
	};
};
