export const USER_CREDENTIALS_MODAL = 'USER_CREDENTIALS_MODAL';
export const POLICY_CANCEL_CONFIRM_MODEL = 'POLICY_CANCEL_CONFIRM_MODEL';
export const CONFIRMATION_MODAL = 'CONFIRMATION_MODAL';
export const SELECT_ADD_ON_MODAL = 'SELECT_ADD_ON_MODAL';
export const REPORT_MODAL = 'REPORT_MODAL';
export const POLICY_EMAIL_MODAL = 'POLICY_EMAIL_MODAL';
export const AMEND_POLICY_MODAL = 'AMEND_POLICY_MODAL';
export const RAISE_TICKET_MODAL = 'RAISE_TICKET_MODAL';
export const WHOLE_SELLERS_MODAL = 'WHOLE_SELLERS_MODAL';
export const AGENCY_CREDENTIALS_MODAL = 'AGENCY_CREDENTIALS_MODAL';

export const userCredentialsModal = (payload) => ({
	type: USER_CREDENTIALS_MODAL,
	payload,
});
export const wholeSellersModal = (payload) => ({
	type: WHOLE_SELLERS_MODAL,
	payload,
});

export const confirmationModal = (payload) => ({
	type: CONFIRMATION_MODAL,
	payload,
});

export const selectAddOnModal = (payload) => ({
	type: SELECT_ADD_ON_MODAL,
	payload,
});

export const reportModal = (payload) => ({
	type: REPORT_MODAL,
	payload,
});

export const policyEmailModal = (payload) => ({
	type: POLICY_EMAIL_MODAL,
	payload,
});

export const amendPolicyModal = (payload) => ({
	type: AMEND_POLICY_MODAL,
	payload,
});

export const raiseTicketModal = (payload) => ({
	type: RAISE_TICKET_MODAL,
	payload,
});
export const agencyCredentialsModal = (payload) => ({
	type: USER_CREDENTIALS_MODAL,
	payload,
});
export const policyCancelConfirmModel = (payload) => ({
	type: POLICY_CANCEL_CONFIRM_MODEL,
	payload,
});
