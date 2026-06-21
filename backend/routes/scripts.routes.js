const express = require('express');
const router = express.Router();
const { errorHandler } = require('../middleware/errorHandler');
const authCvnAdmin = require('../middleware/authCvnAdmin');
const { fixPremium } = require('../controllers/scripts.controller');

//POST routes
router.post('/fix-premium', authCvnAdmin, errorHandler(fixPremium));

module.exports = router;
