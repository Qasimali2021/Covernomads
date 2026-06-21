const express = require('express');
const {getAllPayments} = require('../controllers/payment.controller')
const router = express.Router();
const { errorHandler } = require('../middleware/errorHandler');
const authCvnAdmin = require('../middleware/authCvnAdmin');
const {
	stripeWebhook,
	createBalanceClearanceCheckoutUrl,
} = require('../controllers/payment.controller');
const authClient = require('../middleware/authClient');
const {
	validate,
} = require('../middleware/validators/payment.controller.validator');

//POST routes
router.post('/stripe-webhook', errorHandler(stripeWebhook));
router.post(
	'/balance/clearance',
	authClient(['WHOLESELLER', 'USER']),
	validate('createBalanceClearanceCheckoutUrl'),
	errorHandler(createBalanceClearanceCheckoutUrl)
);
router.get(
	'/getallpayments',
	authClient(['WHOLESELLER', 'USER']),
	errorHandler(getAllPayments)
)
module.exports = router;
