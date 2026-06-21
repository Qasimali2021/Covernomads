const {
	calculateFamilyPremium,
	calculateAgeFactor,
} = require('./calculateAgeFactor');

const calculatePremium = ({
	insurerCode,
	premium,
	productCode,
	numOfPax,
	multiplier,
	age,
}) => {
	let calculatedPrice = 0;
	if (insurerCode === 'IHO') {
		// don't charge children premium for family plan
		if (productCode == 'ELTFAM') {
			calculatedPrice = calculateFamilyPremium(numOfPax, age);
		} else {
			calculatedPrice = calculateAgeFactor(numOfPax, age);
		}
	}
	return {
		premium: calculatedPrice,
	};
};

module.exports = calculatePremium;
