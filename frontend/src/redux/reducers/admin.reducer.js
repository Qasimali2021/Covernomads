import * as Actions from '../actions/cvnadmin.actions';

const initialState = {
	currentUser: null,
	allUsers: null,
};

export const adminReducer = (state = initialState, action) => {
	const { type, payload } = action;

	switch (type) {
		case Actions.GET_CURRENT_CVN_ADMIN:
			return (state = {
				...state,
				currentUser: payload,
			});
		case Actions.GET_ALL_CVN_ADMINS:
			return (state = {
				...state,
				allUsers: payload,
			});
		default:
			return state;
	}
};
