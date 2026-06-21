const getAddOnStr = (addOns) => {
	let addOnStr = '';
	if (!addOns || addOns?.length == 0) return '(None)';
	addOns?.map((addOn) => (addOnStr += addOn?.label + '; '));
	return addOnStr;
};

export default getAddOnStr;
