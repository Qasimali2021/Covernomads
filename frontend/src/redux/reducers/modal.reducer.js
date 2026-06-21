import * as Actions from '../actions/modal.actions';
const initialState = {
	userCredentialsModal: { isOpen: false },
	confirmationModal: { isOpen: false },
	selectAddOnModal: { isOpen: false },
	reportModal: { isOpen: false },
	policyEmailModal: { isOpen: false },
	amendPolicyModal: { isOpen: false },
	raiseTicketModal: { isOpen: false },
	agencyCredentialsModal: { isOpen: false },
	policyCancelConfirmModel: { isOpen: false },
};

export const modalReducer = (state = initialState, action) => {
	const { type, payload } = action;
	switch (type) {
		case Actions.USER_CREDENTIALS_MODAL:
			return { ...initialState, userCredentialsModal: payload };
		case Actions.CONFIRMATION_MODAL:
			return { ...initialState, confirmationModal: payload };
		case Actions.SELECT_ADD_ON_MODAL:
			return { ...initialState, selectAddOnModal: payload };
		case Actions.REPORT_MODAL:
			return { ...initialState, reportModal: payload };
		case Actions.POLICY_EMAIL_MODAL:
			return { ...initialState, policyEmailModal: payload };
		case Actions.AMEND_POLICY_MODAL:
			return { ...initialState, amendPolicyModal: payload };
		case Actions.RAISE_TICKET_MODAL:
			return { ...initialState, raiseTicketModal: payload };
		case Actions.AGENCY_CREDENTIALS_MODAL:
			return { ...initialState, raiseTicketModal: payload };
		case Actions.POLICY_CANCEL_CONFIRM_MODEL:
			return { ...initialState, policyCancelConfirmModel: payload };
		default:
			return state;
	}
};
