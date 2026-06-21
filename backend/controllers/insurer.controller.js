const { getCollection } = require('../db');

const { generateRandomString, formatIds } = require('../utils.js');

const Insurer = getCollection('insurers');

// @desc    Creates a new insurance company
// @route   POST /api/insurers
// @access  INTERNAL
const createInsurer = async (req, res) => {
	const { name } = req.body;

	const { insertedId } = await Insurer.insertOne({
		name: name,
	});
	const createdInsurer = await Insurer.findOne({ _id: insertedId });

	return res.status(201).json({
		msg: 'Insurer created.',
		insurer: formatIds(createdInsurer, 'insurer'),
	});
};

// @desc    Get all insurers
// @route   POST /api/insurers/get-insurers
// @access  INTERNAL
const getAllInsurers = async (req, res) => {
	try {
		const insurers = await Insurer.find({}).project({ password: 0 }).toArray();
		res.json(insurers);
	} catch (error) {
		res.status(500).json({ message: 'Failed to fetch insurers', error });
	}
};

module.exports = {
	createInsurer,
	getAllInsurers,
};
