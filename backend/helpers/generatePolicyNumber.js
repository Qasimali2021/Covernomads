const { ObjectId } = require('mongodb');
const { getCollection } = require('../db');

const Policy = getCollection('policies');
const Agency = getCollection('agencies');
const Insurer = getCollection('insurers');

const generatePolicyNumber = async ({ agencyId, productCode }) => {
	const foundAgency = await Agency.findOne({ _id: new ObjectId(agencyId) });
	const foundInsurer = await Insurer.findOne({
		_id: new ObjectId(foundAgency.insurer),
	});
	const totalPolicies = await Policy.countDocuments({
		agency: { $exists: true },
	});
	let numberStr = (totalPolicies + 1).toString().padStart(9, '0');
	let result = `CVN-AE-${foundInsurer.code}-${productCode}-${numberStr}`;
	return result;
};
const addPassangerNoInPolicyNumber = ({ policy, passangerNo }) => {
	if (!policy) {
		return;
	}
	const splitLength = policy.split('-').length;
	const parts = policy.split('-');
	const lastPart = parts.pop();
	if (splitLength === 5) {
		return policy + `-${passangerNo}-0`;
	} else if (splitLength === 6) {
		return [...parts, passangerNo, lastPart].join('-');
	}
	return policy;
};

module.exports = { generatePolicyNumber, addPassangerNoInPolicyNumber };
