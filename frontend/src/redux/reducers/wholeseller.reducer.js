import * as Actions from '../actions/wholeseller.actions';

const initialState = {
	currentWholeSeller: null,
	wholesellers: null,
};

export const wholesellerReducer = (state = initialState, action) => {
	const { type, payload } = action;

	switch (type) {
		case Actions.GET_CURRENT_WHOLESELLER:
			return (state = {
				...state,
				currentWholeSeller: payload,
			});
		case Actions.GET_ALL_WHOLESELLERS:
			return (state = {
				...state,
				wholesellers: payload,
			});
		default:
			return state;
	}
};
