import { COUNTRIES, ORIGINAL_COUNTRIES } from '@/countriesList';
import moment from 'moment';
import toast from 'react-hot-toast';
import { getJsDateFromExcel } from 'excel-date-to-js';

const validateGroupListData = (data) => {
	console.log(data);
	const nameRegex = new RegExp(
		"^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžæÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$"
	);
	const passportRegex = new RegExp('^[A-Za-z0-9]+$');
	const emailRegex = new RegExp(
		'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}$'
	);

	for (let passenger of data) {
		passenger['First Name'] = passenger['First Name']?.trim();
		passenger['Last Name'] = passenger['Last Name']?.trim();
		passenger['Gender'] = passenger['Gender']?.trim();
		passenger['Nationality'] = passenger['Nationality']?.trim();
		passenger['Date of Birth'] = moment(
			getJsDateFromExcel(passenger['Date of Birth'])
		).format('DD/MM/YYYY');
		passenger['Passport No'] = passenger['Passport No']?.trim();
		passenger['Email'] = passenger['Email']?.trim();
		passenger['Type'] = passenger['Type']?.trim();

		if (
			!passenger['First Name'] ||
			!passenger['Last Name'] ||
			!passenger['Gender'] ||
			!passenger['Nationality'] ||
			!passenger['Date of Birth'] ||
			!passenger['Passport No'] ||
			!passenger['Email'] ||
			!passenger['Type']
		) {
			toast.error(
				'Invalid passenger info! Following columns are required: "First Name",  "Last Name",  "Gender",  "Nationality",  "Date of Birth",  "Passport No",  "Email", "Type"'
			);
			return false;
		}
		if (
			passenger['First Name'].length > 50 ||
			!nameRegex.test(passenger['First Name'])
		) {
			toast.error(
				`Error at row ${passenger.__rowNum__}: First Name must be less than 50 characters. No number and special characters allowed.`
			);
			return false;
		}
		if (
			passenger['Last Name'].length > 50 ||
			!nameRegex.test(passenger['Last Name'])
		) {
			toast.error(
				`Error at row ${passenger.__rowNum__}: Last Name must be less than 50 characters. No number and special characters allowed.`
			);
			return false;
		}
		if (passenger['Gender'] != 'M' && passenger['Gender'] != 'F') {
			toast.error(
				`Error at row ${passenger.__rowNum__}: Gender must be either M or F.`
			);
			return false;
		}
		if (
			!moment(
				passenger['Date of Birth'],
				[
					'DD/MM/YYYY',
					'D/M/YYYY',
					'DD/M/YYYY',
					'D/MM/YYYY',
					'D/M/YY',
					'MM/DD/YY',
					'M/DD/YY',
					'M/D/YY',
				],
				true
			).isValid()
		) {
			console.log(passenger['Date of Birth']);
			toast.error(
				`Error at row ${passenger.__rowNum__}: Date of Birth must be in D/M/YYYY format.`
			);
			return false;
		}
		if (
			passenger['Passport No'].length > 15 ||
			!passportRegex.test(passenger['Passport No'])
		) {
			toast.error(
				`Error at row ${passenger.__rowNum__}: Passport No must be less than 15 characters. No spaces and special characters allowed.`
			);
			return false;
		}
		if (!emailRegex.test(passenger['Email'])) {
			toast.error(`Error at row ${passenger.__rowNum__}: Invalid email.`);
			return false;
		}
		if (
			!ORIGINAL_COUNTRIES.find(
				(country) => country.name === passenger['Nationality']
			)
		) {
			toast.error(
				`Error at row ${passenger.__rowNum__}: Nationality must be a valid country.`
			);
			return false;
		}
		if (
			!['SUPER SENIOR', 'SENIOR', 'ADULT', 'CHILD'].includes(passenger['Type'])
		) {
			toast.error(
				`Error at row ${passenger.__rowNum__}: Type must be either SUPER SENIOR, SENIOR, ADULT or CHILD`
			);
			return false;
		}
	}
	return true;
};

export default validateGroupListData;
