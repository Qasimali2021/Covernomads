const express = require('express');
const router = express.Router();
const { errorHandler } = require('../middleware/errorHandler');
const {
	validate,
} = require('../middleware/validators/agency.controller.validator');
const {
	createAgency,
	getAgencySalesStatement,
	getAllAgencies,
	getSingleAgency,
	updateAgency,
	setInitalBalance,
} = require('../controllers/agency.controller');
const { authToken } = require('../middleware/authToken');
const authCvnAdmin = require('../middleware/authCvnAdmin');
const authClient = require('../middleware/authClient');

//POST routes
router.post(
	'/',
	authClient(['WHOLESELLER', 'ADMIN']),
	validate('createAgency'),
	errorHandler(createAgency)
);
router.patch(
	'/update-agency',
	authClient(['WHOLESELLER', 'ADMIN']),
	validate('updateAgency'),
	errorHandler(updateAgency)
);

//GET routes
router.get(
	'/sales-statement',
	authToken,
	errorHandler(getAgencySalesStatement)
);
router.get(
	'/single-agency',
	authClient(['WHOLESELLER', 'ADMIN', 'USER']),
	getSingleAgency
);
router.get(
	'/:page',
	authClient(['WHOLESELLER', 'ADMIN', 'USER']),
	errorHandler(getAllAgencies)
);
router.post('/set-status', errorHandler(setInitalBalance));
router.post(
	'/set-inital-balance',
	authCvnAdmin,
	errorHandler(setInitalBalance)
);

module.exports = router;
