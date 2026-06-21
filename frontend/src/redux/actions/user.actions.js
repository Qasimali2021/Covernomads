import networkRequest from '../../utilities/networkRequest';

export const GET_CURRENT_USER = 'GET_CURRENT_USER';
export const GET_ALL_USERS = 'GET_ALL_USERS';

export const getCurrentUser = () => {
	return async (dispatch) => {
		const { user } = await networkRequest({
			method: 'GET',
			url: 'users/me',
		});
		if (user && typeof window !== 'undefined')
			localStorage.setItem('currentUser', JSON.stringify({ user }));
		dispatch({
			type: GET_CURRENT_USER,
			payload: user,
		});
	};
};

export const getAllUsers = () => {
	return async (dispatch) => {
		const { users } = await networkRequest({
			method: 'GET',
			url: 'users',
		});
		dispatch({
			type: GET_ALL_USERS,
			payload: users,
		});
	};
};
