const { jsPDF } = require('jspdf');
const { ToWords } = require('to-words');
const convertToCurrencyText = require('./convertNumToWords');
require('jspdf-autotable');
const toWords = new ToWords();

const HEADER_MARGIN = 65;

const TEXT_FONT_SIZE = 8;
const SUBHEADING_FONT_SIZE = 10;
const HEADING_FONT_SIZE = 12;

// Function to convert an image URL to base64
async function getBase64FromUrl(url) {
	const response = await fetch(url);
	const arrayBuffer = await response.arrayBuffer();
	const buffer = Buffer.from(arrayBuffer);
	return buffer.toString('base64');
}

const generateInvoice = async ({ insurerCode, data }) => {
	console.log(data);
	if (insurerCode === 'IHO') {
		const doc = new jsPDF('p', 'mm', 'a4');
		const pageWidth = doc.internal.pageSize.getWidth();
		const pageHeight = doc.internal.pageSize.getHeight();

		const headerImgBase64 = await getBase64FromUrl(
			'https://storage.googleapis.com/coi_templates/IHO/iho-logo.png'
		);
		const signatureImgBase64 = await getBase64FromUrl(
			'https://storage.googleapis.com/coi_templates/IHO/iho-signature.png'
		);
		const stampImgBase64 = await getBase64FromUrl(
			'https://storage.googleapis.com/coi_templates/IHO/iho-stamp.png'
		);

		// Add header image
		doc.addImage(
			`data:image/png;base64,${headerImgBase64}`,
			'PNG',
			15,
			10,
			40,
			20
		);

		doc
			.setFontSize(HEADING_FONT_SIZE)
			.setTextColor(0, 0, 0)
			.setFont(undefined, 'bold')
			.text('DEBIT TAX INVOICE', pageWidth / 2, 40, {
				align: 'center',
			});
		//Policy Details
		const policyDetails = [
			['Invoice Number', `:  ${data.policyNumber.split('-').pop()}`],
			['Invoice Date', `:  ${data.issueDate}`],
			['Policy No', `:  ${data.policyNumber}`],
		];
		doc.autoTable({
			startY: 45,
			body: policyDetails.map((row) => row.map((cell) => cell || '')),
			theme: 'plain',
			styles: {
				fontSize: TEXT_FONT_SIZE,
				cellPadding: 1,
				fontStyle: 'bold',
			},
			didParseCell: function (data) {
				// Apply bold to the first column
				if (data.column.index === 0) {
					data.cell.styles.fontStyle = 'bold';
				}
				// Apply normal to the second column
				if (data.column.index === 1) {
					data.cell.styles.fontStyle = 'normal';
				}
			},
			margin: { left: 120 },
		});
		//Insurer Details
		const insurerDetails = [
			['TRN', `:  100287232100003`],
			['Tel No', `:  ${data.policyHolder.mobileNumber}`],
			['Email', `:  ${data.policyHolder.email}`],
			['To', `:  ${data.policyHolder.firstName} ${data.policyHolder.lastName}`],
			['TRN', `:`],
			[
				'Insured',
				`:  ${data.policyHolder.firstName} ${data.policyHolder.lastName}`,
			],
		];
		doc.autoTable({
			startY: 65,
			body: insurerDetails.map((row) => row.map((cell) => cell || '')),
			theme: 'plain',
			styles: {
				fontSize: TEXT_FONT_SIZE,
				cellPadding: 1,
				fontStyle: 'bold',
			},
			didParseCell: function (data) {
				// Apply bold to the first column
				if (data.column.index === 0) {
					data.cell.styles.fontStyle = 'bold';
				}
				// Apply normal to the second column
				if (data.column.index === 1) {
					data.cell.styles.fontStyle = 'normal';
				}
			},
			margin: { left: 10 },
		});

		// Note
		doc.setFontSize(TEXT_FONT_SIZE);
		doc.setFont(undefined, 'normal');
		doc.text(
			'Please note that we have DEBITED your Account with the following :',
			10,
			doc.lastAutoTable.finalY + 5
		);
		//information
		const amountInWords = convertToCurrencyText(data.totalPremium);
		const information = [
			// First row
			[
				{
					content: 'Information',
					styles: { fontStyle: 'bold', fontSize: HEADING_FONT_SIZE },
				},
				{
					content: 'AED',
					styles: { fontStyle: 'normal', fontSize: HEADING_FONT_SIZE },
				},
			],

			// Second row (spanning across two lines)
			[
				{
					content: `BEING PREMIUM CHARGED AGAINST POLICY ${data.policyNumber}\nVALUE ADDED TAX 5%`,
					colSpan: 1, // You can adjust if needed, but here it's single column
					styles: { fontStyle: 'normal' },
				},
				{
					content: `${data.unitPremium}\n${data.totalVat}`,
					colSpan: 1,
					styles: { fontStyle: 'normal' },
				},
			],

			// Third row (Total)
			[
				{
					content: `TOTAL:\n(${amountInWords})`,
					colSpan: 1,
					styles: { fontStyle: 'normal' },
				},
				{
					content: `${data.totalPremium}`,
					colSpan: 1,
					styles: { fontStyle: 'normal' },
				},
			],
		];

		doc.autoTable({
			startY: doc.lastAutoTable.finalY + 10,
			body: information.map((row) => row.map((cell) => cell || '')),
			theme: 'grid',
			styles: {
				fontSize: TEXT_FONT_SIZE,
				cellPadding: 1,
				fontStyle: 'normal',
				lineHeight: 1.5,
			},
			// didParseCell: function (data) {
			// 	// Apply bold to the first column
			// 	if (data.column.index === 0 && data.row.index === 0) {
			// 		data.cell.styles.fontStyle = 'bold';
			// 		data.cell.styles.fontSize = HEADING_FONT_SIZE;
			// 	}
			// },
			margin: { left: 10 },
		});

		// Amount in words
		// const amountInWords = convertToCurrencyText(data.totalPremium);
		// doc.setFontSize(TEXT_FONT_SIZE);
		// doc.setFont(undefined, 'normal');
		// doc.text(`(${amountInWords})`, 10, doc.lastAutoTable.finalY + 5);
		doc.text(`E.O.E`, 10, doc.lastAutoTable.finalY + 10);
		doc.text(
			`This is a Computer Generated Document and Hence No Signature is Required`,
			70,
			doc.lastAutoTable.finalY + 15
		);
		// const recipientDetails = [
		// 	[
		// 		`${data.policyHolder.firstName} ${data.policyHolder.lastName}`,
		// 		'N/A',
		// 		'N/A',
		// 	],
		// ];
		// doc.autoTable({
		// 	startY: doc.lastAutoTable.finalY + 15,
		// 	head: [['Name', 'Address', 'VAT #']],
		// 	body: recipientDetails.map((row) => row.map((cell) => cell || '')),
		// 	theme: 'grid',
		// 	headStyles: {
		// 		fillColor: [201, 216, 238],
		// 		lineWidth: 0.3,
		// 		lineColor: [0, 0, 0],
		// 	},
		// 	bodyStyles: {
		// 		lineWidth: 0.3,
		// 		lineColor: [0, 0, 0],
		// 	},
		// 	styles: {
		// 		fontSize: TEXT_FONT_SIZE,
		// 		cellPadding: 1,
		// 		fontStyle: 'bold',
		// 		textColor: '#000000',
		// 	},
		// });

		// //Policy Details
		// doc.setFontSize(SUBHEADING_FONT_SIZE);
		// doc.text('Policy Details:', 14, doc.lastAutoTable.finalY + 10);
		// const policyDetailspolicyDetails = [
		// 	['Type of Policy', data.productName],
		// 	['Policy Number', data.policyNumber],
		// 	['Policy Period', `${data.issueDate} TO ${data.expiryDate}`],
		// ];
		// doc.autoTable({
		// 	startY: doc.lastAutoTable.finalY + 15,
		// 	body: policyDetails.map((row) => row.map((cell) => cell || '')),
		// 	columnStyles: {
		// 		0: { halign: 'left', fillColor: [201, 216, 238], cellWidth: 30 },
		// 	},
		// 	theme: 'plain',
		// 	styles: {
		// 		fontSize: TEXT_FONT_SIZE,
		// 		cellPadding: 1,
		// 		fontStyle: 'bold',
		// 	},
		// });

		// //Broker Details
		// doc.setFontSize(SUBHEADING_FONT_SIZE);
		// doc.text('Broker Details:', 120, doc.lastAutoTable.finalY - 21);
		// const brokerDetails = [
		// 	['Broker/Sales Staff', 'N/A'],
		// 	['Address', 'N/A'],
		// 	['VAT No.', 'N/A'],
		// ];
		// doc.autoTable({
		// 	startY: doc.lastAutoTable.finalY - 16,
		// 	body: brokerDetails.map((row) => row.map((cell) => cell || '')),
		// 	columnStyles: {
		// 		0: { halign: 'left', fillColor: [201, 216, 238], cellWidth: 30 },
		// 	},
		// 	theme: 'plain',
		// 	styles: {
		// 		fontSize: TEXT_FONT_SIZE,
		// 		cellPadding: 1,
		// 		fontStyle: 'bold',
		// 	},
		// 	margin: { left: 120 },
		// });

		// //Narration Details
		// const narrationDetails = [
		// 	['Narration', `Premium for MMT ${data.productName} - Individual`],
		// ];
		// doc.autoTable({
		// 	startY: doc.lastAutoTable.finalY + 10,
		// 	body: narrationDetails.map((row) => row.map((cell) => cell || '')),
		// 	columnStyles: {
		// 		0: { halign: 'left', fillColor: [201, 216, 238], cellWidth: 30 },
		// 	},
		// 	theme: 'grid',
		// 	// bodyStyles: {
		// 	// 	lineWidth: 0.3,
		// 	// 	lineColor: [0, 0, 0],
		// 	// },
		// 	styles: {
		// 		fontSize: TEXT_FONT_SIZE,
		// 		cellPadding: 1,
		// 		fontStyle: 'bold',
		// 		textColor: '#000000',
		// 	},
		// });

		// //Transaction Details
		// doc.setFontSize(SUBHEADING_FONT_SIZE);
		// doc.text('Transaction Details:', 14, doc.lastAutoTable.finalY + 10);
		// const transactionDetails = [
		// 	[
		// 		'1',
		// 		'Premium',
		// 		'1',
		// 		data.unitPremium,
		// 		data.unitPremium,
		// 		data.taxRate,
		// 		data.totalVat,
		// 	],
		// ];
		// doc.autoTable({
		// 	startY: doc.lastAutoTable.finalY + 15,
		// 	head: [
		// 		[
		// 			'Sr No.',
		// 			'Description of Services',
		// 			'Quantity',
		// 			'Unit Price (AED)',
		// 			'Taxable Amount (AED)',
		// 			'Tax Rate',
		// 			'Tax Amount (AED)',
		// 		],
		// 	],
		// 	body: transactionDetails.map((row) => row.map((cell) => cell || '')),
		// 	theme: 'grid',
		// 	headStyles: {
		// 		fillColor: [201, 216, 238],
		// 		lineWidth: 0.3,
		// 		lineColor: [0, 0, 0],
		// 		halign: 'center',
		// 		valign: 'middle',
		// 	},
		// 	bodyStyles: {
		// 		lineWidth: 0.3,
		// 		lineColor: [0, 0, 0],
		// 		halign: 'center',
		// 		valign: 'middle',
		// 	},
		// 	styles: {
		// 		fontSize: TEXT_FONT_SIZE,
		// 		cellPadding: 1,
		// 		fontStyle: 'bold',
		// 		textColor: '#000000',
		// 	},
		// });

		// //Amount Details
		// const amountDetails = [
		// 	['Total Amount', data.totalPremium],
		// 	['Invoice Currency', 'AED'],
		// 	[
		// 		'Total Amount payable in AED',
		// 		toWords.convert(data.totalPremium, {
		// 			currency: true,
		// 			currencyOptions: {
		// 				name: 'Dirham',
		// 				plural: 'Dirhams',
		// 				fractionalUnit: {
		// 					name: 'Fil',
		// 					plural: 'Fils',
		// 				},
		// 			},
		// 		}),
		// 	],
		// 	['VAT Category', 'Standard'],
		// ];
		// doc.autoTable({
		// 	startY: doc.lastAutoTable.finalY + 10,
		// 	body: amountDetails.map((row) => row.map((cell) => cell || '')),
		// 	columnStyles: {
		// 		0: { halign: 'left', fillColor: [201, 216, 238], cellWidth: 30 },
		// 	},
		// 	theme: 'grid',
		// 	bodyStyles: {
		// 		lineWidth: 0.3,
		// 		lineColor: [0, 0, 0],
		// 	},
		// 	styles: {
		// 		fontSize: TEXT_FONT_SIZE,
		// 		cellPadding: 1,
		// 		fontStyle: 'bold',
		// 		textColor: '#000000',
		// 	},
		// });

		// doc
		// 	.setFontSize(SUBHEADING_FONT_SIZE)
		// 	.text(
		// 		'Note: This is a computer generated document that does not require any signature.',
		// 		15,
		// 		doc.lastAutoTable.finalY + 15
		// 	);

		return doc.output('arraybuffer');
	}
	return null;
};

module.exports = generateInvoice;
