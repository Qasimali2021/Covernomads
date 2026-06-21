const roundNumber = (num, decimalPlaces) => {
	if (typeof num !== 'number' || typeof decimalPlaces !== 'number') {
		throw new TypeError('Both arguments must be numbers');
	}
	const factor = Math.pow(10, decimalPlaces);
	return Math.round((num + Number.EPSILON) * factor) / factor;
};

export default roundNumber;
