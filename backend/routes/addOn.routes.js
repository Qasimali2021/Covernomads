const express = require('express');
const router = express.Router();
const { errorHandler } = require('../middleware/errorHandler');
const { authToken } = require('../middleware/authToken');
const { getAddOns } = require('../controllers/addOn.controller');

//GET routes
router.get('/', authToken, errorHandler(getAddOns));

module.exports = router;
