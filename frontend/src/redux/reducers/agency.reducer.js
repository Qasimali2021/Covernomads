import * as Actions from '../actions/agency.actions';

const initialState = {
	currentAgency: null,
	allAgencies: null,
};

export const agencyReducer = (state = initialState, action) => {
	const { type, payload } = action;

	switch (type) {
		case Actions.GET_CURRENT_AGENCY:
			return (state = {
				...state,
				currentAgency: payload,
			});
		case Actions.GET_ALL_AGENCIES:
			return (state = {
				...state,
				allAgencies: payload,
			});
		default:
			return state;
	}
};
