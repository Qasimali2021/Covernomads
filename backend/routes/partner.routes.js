const express = require('express');
const router = express.Router();
const { errorHandler } = require('../middleware/errorHandler');
const {
	validate,
} = require('../middleware/validators/partner.controller.validator');
const { createPartner } = require('../controllers/partner.controller');
const authCvnAdmin = require('../middleware/authCvnAdmin');

//POST routes
router.post(
	'/',
	authCvnAdmin,
	validate('createPartner'),
	errorHandler(createPartner)
);

module.exports = router;
