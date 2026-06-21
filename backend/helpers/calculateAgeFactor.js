const calculateAgeFactor = (numOfPax, age) => {
	const priceWithAgeFactore = {
		total: 0,
		totalExclVat: 0,
		totalVat: 0,
	};

	priceWithAgeFactore.total =
		numOfPax.children * age[0].price.AED +
		numOfPax.adults * age[0].price.AED +
		numOfPax.seniors * age[1].price.AED +
		numOfPax.superSeniors * age[2].price.AED;
	priceWithAgeFactore.totalExclVat =
		numOfPax.children * age[0].priceExclVat.AED +
		numOfPax.adults * age[0].priceExclVat.AED +
		numOfPax.seniors * age[1].priceExclVat.AED +
		numOfPax.superSeniors * age[2].priceExclVat.AED;
	priceWithAgeFactore.totalVat =
		numOfPax.children * age[0].vat.AED +
		numOfPax.adults * age[0].vat.AED +
		numOfPax.seniors * age[1].vat.AED +
		numOfPax.superSeniors * age[2].vat.AED;
	return priceWithAgeFactore;
};

const calculateFamilyPremium = (numOfPax, age) => {
	const priceWithAgeFactore = {
		total: 0,
		totalExclVat: 0,
		totalVat: 0,
	};
	if (numOfPax.superSeniors != 0) {
		priceWithAgeFactore.total = age[2].price.AED;
		priceWithAgeFactore.totalExclVat = age[2].priceExclVat.AED;
		priceWithAgeFactore.totalVat = age[2].vat.AED;
		return priceWithAgeFactore;
	}
	if (numOfPax.seniors != 0) {
		priceWithAgeFactore.total = age[1].price.AED;
		priceWithAgeFactore.totalExclVat = age[1].priceExclVat.AED;
		priceWithAgeFactore.totalVat = age[1].vat.AED;
		return priceWithAgeFactore;
	}
	priceWithAgeFactore.total = age[0].price.AED;
	priceWithAgeFactore.totalExclVat = age[0].priceExclVat.AED;
	priceWithAgeFactore.totalVat = age[0].vat.AED;
	return priceWithAgeFactore;
};

module.exports = { calculateAgeFactor, calculateFamilyPremium };
