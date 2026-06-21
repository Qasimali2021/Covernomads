const { roundToTwoDecimals } = require('../utils');

const getAddOnPrice = ({ premium, addOns }) => {
	let addOnTotal = 0;
	addOns.map((addOn) => (addOnTotal += addOn.multiplier));
	return roundToTwoDecimals(premium * addOnTotal);
};

module.exports = getAddOnPrice;
