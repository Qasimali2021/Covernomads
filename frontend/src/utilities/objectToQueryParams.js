const objectToQueryParams = (obj) => {
	if (!obj) return '';
	const queryParams = Object.keys(obj)
		.filter((key) => obj[key] !== null)
		.map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(obj[key])}`)
		.join('&');

	return queryParams;
};

export default objectToQueryParams;
