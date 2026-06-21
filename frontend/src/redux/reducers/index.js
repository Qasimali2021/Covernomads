import { combineReducers } from 'redux';
import { adminReducer } from './admin.reducer';
import { agencyReducer } from './agency.reducer';
import { modalReducer } from './modal.reducer';
import { userReducer } from './user.reducer';
import { wholesellerReducer } from './wholeseller.reducer';

const allReducers = combineReducers({
	userReducer,
	modalReducer,
	wholesellerReducer,
	adminReducer,
	agencyReducer,
});

export default allReducers;
