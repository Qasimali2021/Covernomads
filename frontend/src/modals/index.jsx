import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import * as modalActions from '../redux/actions/modal.actions';
import UserCredentialsModal from './UserCredentialsModal';
import ConfirmationModal from './ConfirmationModal';
import SelectAddOnModal from './SelectAddOnModal';
import ReportModal from './ReportModal';
import PolicyEmailModal from './PolicyEmailModal';
import AmendPolicyModal from './AmendPolicyModal';
import RaiseTicketModal from './RaiseTicketModal';
import PolicyCancelConfirmModel from './PolicyCancelConfirmModel';

const AllModalsRoot = () => {
	const dispatch = useDispatch();

	const globalModalState = useSelector((state) => state.modalReducer);

	return (
		<React.Fragment>
			{globalModalState.userCredentialsModal.isOpen && (
				<UserCredentialsModal
					{...globalModalState.userCredentialsModal}
					modalCloseHandler={() =>
						dispatch(modalActions.userCredentialsModal({ isOpen: false }))
					}
				/>
			)}
			{globalModalState.confirmationModal.isOpen && (
				<ConfirmationModal
					{...globalModalState.confirmationModal}
					modalCloseHandler={() =>
						dispatch(modalActions.confirmationModal({ isOpen: false }))
					}
				/>
			)}
			{globalModalState.selectAddOnModal.isOpen && (
				<SelectAddOnModal
					{...globalModalState.selectAddOnModal}
					modalCloseHandler={() =>
						dispatch(modalActions.selectAddOnModal({ isOpen: false }))
					}
				/>
			)}
			{globalModalState.reportModal.isOpen && (
				<ReportModal
					{...globalModalState.reportModal}
					modalCloseHandler={() =>
						dispatch(modalActions.reportModal({ isOpen: false }))
					}
				/>
			)}
			{globalModalState.policyEmailModal.isOpen && (
				<PolicyEmailModal
					{...globalModalState.policyEmailModal}
					modalCloseHandler={() =>
						dispatch(modalActions.policyEmailModal({ isOpen: false }))
					}
				/>
			)}
			{globalModalState.amendPolicyModal.isOpen && (
				<AmendPolicyModal
					{...globalModalState.amendPolicyModal}
					modalCloseHandler={() =>
						dispatch(modalActions.amendPolicyModal({ isOpen: false }))
					}
				/>
			)}
			{globalModalState.raiseTicketModal.isOpen && (
				<RaiseTicketModal
					{...globalModalState.raiseTicketModal}
					modalCloseHandler={() =>
						dispatch(modalActions.raiseTicketModal({ isOpen: false }))
					}
				/>
			)}
			{globalModalState.userCredentialsModal.isOpen && (
				<UserCredentialsModal
					{...globalModalState.userCredentialsModal}
					modalCloseHandler={() =>
						dispatch(modalActions.userCredentialsModal({ isOpen: false }))
					}
				/>
			)}
			{globalModalState.policyCancelConfirmModel.isOpen && (
				<PolicyCancelConfirmModel
					{...globalModalState.policyCancelConfirmModel}
					modalCloseHandler={() =>
						dispatch(modalActions.policyCancelConfirmModel({ isOpen: false }))
					}
				/>
			)}
		</React.Fragment>
	);
};

export default AllModalsRoot;
