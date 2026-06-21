import * as Actions from '../actions/user.actions';

const initialState = {
	currentUser: null,
	allUsers: null,
};

export const userReducer = (state = initialState, action) => {
	const { type, payload } = action;

	switch (type) {
		case Actions.GET_CURRENT_USER:
			return (state = {
				...state,
				currentUser: payload,
			});
		case Actions.GET_ALL_USERS:
			return (state = {
				...state,
				allUsers: payload,
			});
		default:
			return state;
	}
};
