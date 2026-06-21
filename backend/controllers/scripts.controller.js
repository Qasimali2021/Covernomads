const { ObjectId } = require('mongodb');
const { getCollection } = require('../db');
const { formatIds } = require('../utils');

const Policy = getCollection('policies');
const Agency = getCollection('agencies');
const User = getCollection('users');
const Wholeseller = getCollection('wholesellers');

// @desc    Fixes the premium in DB
// @route   POST /api/scripts/fix-premium
// @access  CVN
const fixPremium = async (req, res) => {
	// const policies = await Policy.find({ status: 'confirmed' }).toArray();
	await Policy.updateMany(
		{ status: 'cancelled' }, // Filter to select policies with status 'cancelled'
		{ $set: { 'totalPremium.AED': 0 } } // Set totalPremium.AED to 0
	);

	// var count = 0;
	// policies.forEach(async (policy) => {
	// 	const vat = 0.05 * policy.totalPremium.AED;
	// 	let premiumExclVat = policy.totalPremium.AED - vat;
	// 	let cvnPercentage = 0,
	// 		wholesellerPercentage = 0,
	// 		agencyPercentage = 0,
	// 		staffPercentage = 0,
	// 		pspPercentage = 5;

	// 	let cvnShare = 0,
	// 		wholesellerShare = 0,
	// 		agencyShare = 0,
	// 		staffShare = 0,
	// 		pspShare = 0;

	// 	if (policy.agency) {
	// 		const foundAgency = await Agency.findOne({
	// 			_id: new ObjectId(policy.agency),
	// 		});
	// 		const foundWholeseller = await Wholeseller.findOne({
	// 			_id: new ObjectId(foundAgency.wholeseller),
	// 		});
	// 		const foundUser = await User.findOne({
	// 			_id: new ObjectId(policy?.createdBy),
	// 		});

	// 		//set staff incentive
	// 		if (foundUser.incentivePercentage)
	// 			staffPercentage = foundUser.incentivePercentage;

	// 		agencyPercentage = foundAgency.commissionPercentage;

	// 		if (foundWholeseller.fixedCommission)
	// 			wholesellerPercentage = foundWholeseller.fixedCommission;
	// 		else {
	// 			wholesellerPercentage = 60 - agencyPercentage;
	// 		}
	// 		cvnPercentage =
	// 			75 -
	// 			wholesellerPercentage -
	// 			agencyPercentage -
	// 			staffPercentage -
	// 			pspPercentage;

	// 		cvnShare = premiumExclVat * (cvnPercentage / 100);
	// 		wholesellerShare = premiumExclVat * (wholesellerPercentage / 100);
	// 		agencyShare = premiumExclVat * (agencyPercentage / 100);
	// 		staffShare = premiumExclVat * (staffPercentage / 100);
	// 		pspShare = premiumExclVat * (pspPercentage / 100);
	// 		let netPremium =
	// 			premiumExclVat -
	// 			(cvnShare + wholesellerShare + agencyShare + staffShare + pspShare);
	// 		let difference =
	// 			policy.totalPremium.AED -
	// 			(cvnShare +
	// 				wholesellerShare +
	// 				agencyShare +
	// 				staffShare +
	// 				pspShare +
	// 				netPremium +
	// 				vat);
	// 		if (difference === 0) {
	// 			console.log(++count);
	// 			await Policy.updateOne(
	// 				{ _id: new ObjectId(policy._id) },
	// 				{
	// 					$set: {
	// 						'premiumExclVat.AED': premiumExclVat,
	// 						'vat.AED': vat,
	// 						'netPremium.AED': netPremium,
	// 						'breakdown.cvn.percentage': cvnPercentage,
	// 						'breakdown.cvn.value': cvnShare,
	// 						'breakdown.wholeseller.percentage': wholesellerPercentage,
	// 						'breakdown.wholeseller.value': wholesellerShare,
	// 						'breakdown.agency.percentage': agencyPercentage,
	// 						'breakdown.agency.value': agencyShare,
	// 						'breakdown.staff.percentage': staffPercentage,
	// 						'breakdown.staff.value': staffShare,
	// 						'breakdown.psp.percentage': pspPercentage,
	// 						'breakdown.psp.value': pspShare,
	// 					},
	// 				}
	// 			);
	// 		}
	// 	}
	// });

	return res.status(200).json({
		policies,
	});
};

module.exports = {
	fixPremium,
};

// 6720efba8e28f86e70408815
