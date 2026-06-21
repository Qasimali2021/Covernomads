const express = require('express');
const router = express.Router();
const { errorHandler } = require('../middleware/errorHandler');
const {
	getPolicyProducts,
	createPolicy,
	getPolicies,
	getPolicyCoi,
	verifyPolicyCoi,
	getPolicyInvoice,
	getPolicyReceipt,
	updatePolicy,
	emailPolicy,
	policyTicket,
	cancelPolicy,
	getAllPolicyProducts,
	getFilteredPolicies,
	updatePolicyStatus,
	setInitalAmendValues,
	premiumFix,
} = require('../controllers/policy.controller');
const {
	validate,
} = require('../middleware/validators/policy.controller.validator');
const { authToken } = require('../middleware/authToken');
const authCvnAdmin = require('../middleware/authCvnAdmin');
const authClient = require('../middleware/authClient');

//POST routes
router.post(
	'/',
	authClient(['USER', 'WHOLESELLER', 'ADMIN']),
	validate('createPolicy'),
	errorHandler(createPolicy)
);
router.post(
	'/get-products',
	// authToken,
	authClient(['USER', 'WHOLESELLER']),
	validate('getPolicyProducts'),
	errorHandler(getPolicyProducts)
);
router.post(
	'/get-allproducts',
	authCvnAdmin,
	validate('getPolicyProducts'),
	errorHandler(getAllPolicyProducts)
);
router.post(
	'/email/:policyId',
	authClient(['ADMIN', 'USER', 'WHOLESELLER']),
	errorHandler(emailPolicy)
);
router.post(
	'/ticket/:policyId',
	authClient(['USER']),
	// validate('policyTicket'),
	errorHandler(policyTicket)
);
router.post('/cancel/:policyId', authCvnAdmin, errorHandler(cancelPolicy));

//GET routes
router.get('/get-policies', authClient(['ADMIN']), getFilteredPolicies);
router.get(
	'/:page',
	authClient(['USER', 'WHOLESELLER', 'ADMIN']),
	errorHandler(getPolicies)
);
router.get('/coi/:policyId', errorHandler(getPolicyCoi));
router.get('/invoice/:policyId', errorHandler(getPolicyInvoice));
router.get('/receipt/:policyId', errorHandler(getPolicyReceipt));
router.get('/verify/:policyId', errorHandler(verifyPolicyCoi));

//PATCH routes

router.patch(
	'/update-policy-status',
	authCvnAdmin,
	errorHandler(updatePolicyStatus)
);

router.patch(
	'/:policyId',
	authClient(['WHOLESELLER', 'ADMIN', 'USER']),
	validate('updatePolicy'),
	errorHandler(updatePolicy)
);
router.post(
	'/add-inital-amend-values',
	authCvnAdmin,
	errorHandler(setInitalAmendValues)
);

router.post('/premium-fix', errorHandler(premiumFix));

module.exports = router;
