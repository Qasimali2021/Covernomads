const { jsPDF } = require('jspdf');
const { ToWords } = require('to-words');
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

const generateReceipt = async ({ insurerCode, data }) => {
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
			.text('RECEIPT', pageWidth / 2, 40, {
				align: 'center',
			});

		//Policy Details
		const policyDetails = [
			['Branch', 'Insurance House PJSC - Abu Dhabi.'],
			['Receipt Number', data.policyNumber],
			['Issue Date', data.issueDate],
			['Client ID', 'N/A'],
			[
				'Client Name',
				`${data.policyHolder.firstName} ${data.policyHolder.lastName}`,
			],
			['Address', 'Abu Dhabi, UAE'],
			[
				'Received From',
				`${data.policyHolder.firstName} ${data.policyHolder.lastName}`,
			],
			['Amount', `${data.totalPremium} AED`],
			['Mode of Payment', 'Point of Sale'],
			['Remarks (if any)', 'N/A'],
		];
		doc.autoTable({
			startY: 50,
			body: policyDetails.map((row) => row.map((cell) => cell || '')),
			columnStyles: {
				0: { halign: 'left', fillColor: [201, 216, 238], cellWidth: 40 },
			},
			theme: 'plain',
			styles: {
				fontSize: SUBHEADING_FONT_SIZE,
				cellPadding: 2,
				fontStyle: 'bold',
			},
		});

		//Amount Details
		const amountDetails = [
			['Total', `${data.totalPremium} AED`],
			[
				'Total in words',
				toWords.convert(data.totalPremium, {
					currency: true,
					currencyOptions: {
						name: 'Dirham',
						plural: 'Dirhams',
						fractionalUnit: {
							name: 'Fil',
							plural: 'Fils',
						},
					},
				}),
			],
		];
		doc.autoTable({
			startY: doc.lastAutoTable.finalY + 15,
			body: amountDetails.map((row) => row.map((cell) => cell || '')),
			columnStyles: {
				0: { halign: 'left', fillColor: [201, 216, 238], cellWidth: 40 },
			},
			theme: 'grid',
			styles: {
				fontSize: SUBHEADING_FONT_SIZE,
				cellPadding: 2,
				fontStyle: 'bold',
				lineWidth: 0.3,
				textColor: '#000000',
				lineColor: [0, 0, 0],
			},
		});

		doc
			.setFontSize(SUBHEADING_FONT_SIZE)
			.text(
				'Note: This is a computer generated document that does not require any signature.',
				15,
				doc.lastAutoTable.finalY + 15
			);

		return doc.output('arraybuffer');
	}
	return null;
};

module.exports = generateReceipt;
