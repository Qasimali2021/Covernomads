const { default: axios } = require('axios');
const { ObjectId } = require('mongodb');
const { COUNTRIES } = require('./exports');

const generateRandomString = (length) => {
	const charset =
		'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	let result = '';
	for (let i = 0; i < length; i++) {
		const randomIndex = Math.floor(Math.random() * charset.length);
		result += charset.charAt(randomIndex);
	}
	return result;
};

const generateRandomNumber = (length) => {
	const charset = '0123456789';
	let result = '';
	for (let i = 0; i < length; i++) {
		const randomIndex = Math.floor(Math.random() * charset.length);
		result += charset.charAt(randomIndex);
	}
	return result;
};

const getFileExtension = (fileName) => {
	const parts = fileName?.split('.');
	if (parts?.length === 1 || (parts[0] === '' && parts?.length === 2)) {
		return '';
	}
	return parts?.pop()?.toLowerCase();
};

const isObject = function (obj) {
	const type = typeof obj;
	return type === 'function' || (type === 'object' && !!obj);
};

const formatIds = (inputObject, keyName) => {
	if (Array.isArray(inputObject)) {
		for (let obj of inputObject) {
			formatIds(obj, keyName);
		}
	} else {
		inputObject[`${keyName}Id`] = inputObject?._id;
		delete inputObject?._id;
		for (const [key, value] of Object.entries(inputObject)) {
			if (isObject(value)) formatIds(value, key);
		}
	}
	return inputObject;
};

const sendNetworkRequest = async ({ method, url, headers, body }) => {
	try {
		const response = await axios({
			method: method,
			url: url,
			headers: headers,
			data: body,
		});
		return { data: response.data, status: response.status };
	} catch (error) {
		console.error(
			'NETWORK REQUEST ERROR:',
			JSON.stringify({
				method: error?.config?.method,
				url: error?.config?.url,
				headers: headers,
				body: error?.config?.data,
				response: {
					data: error?.response?.data,
					status: error?.response?.status,
				},
			})
		);
		return { error: error?.response?.data || true };
	}
};

const getDateRange = ({ from, to }) => {
	const startDate = new Date(from);
	startDate.setUTCHours(0, 0, 0, 0);
	const endDate = to ? new Date(to) : new Date();
	endDate.setUTCHours(23, 59, 59, 999);
	return { start: startDate, end: endDate };
};

const roundToTwoDecimals = (number) => {
	return Math.round((number + Number.EPSILON) * 100) / 100;
};

const capitalizeWord = (word) => {
	if (!word) return ''; // Return an empty string if input is empty or not provided
	return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
};

const getCountryName = (countryCode) => {
	return COUNTRIES.find((country) => country.code === countryCode)?.name;
};

module.exports = {
	generateRandomString,
	getFileExtension,
	formatIds,
	getDateRange,
	roundToTwoDecimals,
	capitalizeWord,
	getCountryName,
	generateRandomNumber,
};
