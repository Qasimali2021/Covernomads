const { ObjectId } = require('mongodb');
const { getCollection } = require('../db');

const Agency = getCollection('agencies');
const Wholeseller = getCollection('wholesellers');

const refundDeductions = async ({ agencyId, deduction }) => {
	let updatedValues = {
		wholeseller: { balance: null },
		agency: { balance: null },
	};

	const foundAgency = await Agency.findOne({ _id: new ObjectId(agencyId) });
	const foundWholeseller = await Wholeseller.findOne({
		_id: new ObjectId(foundAgency.wholeseller),
	});

	//refund wholeseller balance
	const wholesellerBalance = foundWholeseller.balance || 0;
	updatedValues.wholeseller.balance =
		wholesellerBalance - deduction.wholeseller;

	//get agency balance addition
	const agencyBalance = foundAgency.balance || 0;
	updatedValues.agency.balance = agencyBalance - deduction.agency;

	//make updates
	const wholesellerValues = updatedValues.wholeseller;
	const agencyValues = updatedValues.agency;
	await Wholeseller.findOneAndUpdate(
		{
			_id: new ObjectId(foundAgency.wholeseller),
		},
		{
			$set: {
				...(wholesellerValues.balance != null && {
					balance: parseFloat(Number(wholesellerValues.balance).toFixed(2)),
				}),
			},
		}
	);
	await Agency.findOneAndUpdate(
		{
			_id: new ObjectId(foundAgency?._id),
		},
		{
			$set: {
				...(agencyValues.balance != null && {
					balance: parseFloat(Number(agencyValues.balance).toFixed(2)),
				}),
			},
		}
	);
	return { success: true };
};

module.exports = refundDeductions;
