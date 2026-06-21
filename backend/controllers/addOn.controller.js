const { ObjectId } = require('mongodb');
const { getCollection } = require('../db');
const { formatIds } = require('../utils');

const AddOn = getCollection('addOns');

// @desc    Returns all offered add ons for an insurer
// @route   POST /api/add-ons
// @access  SUPER, STANDARD
const getAddOns = async (req, res) => {
	const insurerId = req.user.agency.insurer;

	const addOns = await AddOn.find({
		insurer: new ObjectId(insurerId),
	}).toArray();

	return res.status(200).json({
		addOns: formatIds(addOns, 'addOn'),
	});
};

module.exports = {
	getAddOns,
};
