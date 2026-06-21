const { ObjectId } = require('mongodb');
const { getCollection } = require('../db');
const { generateRandomString, formatIds } = require('../utils');

const Partner = getCollection('partners');

// @desc    Creates a new partner account
// @route   POST /api/partners
// @access  INTERNAL
const createPartner = async (req, res) => {
	const { insurerId, name, code, countryCode, commissionPercentage } = req.body;

	const existingPartner = await Partner.findOne({
		code: code,
		countryCode: countryCode,
	});
	if (existingPartner)
		return res
			.status(400)
			.json({ msg: 'Partner with this code and country code already exists.' });

	const generatedApiKey = `cvn_partner_key_${generateRandomString(25)}`;
	const { insertedId } = await Partner.insertOne({
		insurer: new ObjectId(insurerId),
		name,
		code,
		countryCode,
		commissionPercentage,
		apiKey: generatedApiKey,
	});
	const createdPartner = await Partner.findOne({ _id: insertedId });
	return res.status(201).json({
		msg: 'Partner created.',
		partner: formatIds(createdPartner, 'partner'),
	});
};

module.exports = {
	createPartner,
};
