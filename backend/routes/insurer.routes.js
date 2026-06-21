const express = require('express');
const router = express.Router();
const { errorHandler } = require('../middleware/errorHandler');
const {
	createInsurer,
	getAllInsurers,
} = require('../controllers/insurer.controller');
const {
	validate,
} = require('../middleware/validators/insurer.controller.validator');
const authCvnAdmin = require('../middleware/authCvnAdmin');

//POST routes
router.post(
	'/',
	authCvnAdmin,
	validate('createInsurer'),
	errorHandler(createInsurer)
);

//GET routes
router.get('/get-insurers', getAllInsurers);

module.exports = router;
