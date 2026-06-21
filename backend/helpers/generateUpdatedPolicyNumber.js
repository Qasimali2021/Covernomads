const generateUpdatedPolicyNumber = ({ policyNumber }) => {
	let parts = policyNumber.split('-');
	if (parts.length == 6) {
		let parts = policyNumber.split('-');
		let lastPart = parts[parts.length - 1];
		let incrementedLastPart = (parseInt(lastPart) + 1)
			.toString()
			.padStart(lastPart.length, '0');
		parts[parts.length - 1] = incrementedLastPart;
		let newPolicyNumber = parts.join('-');
		return newPolicyNumber;
	}
	return `${policyNumber}-01`;
};

module.exports = generateUpdatedPolicyNumber;
