const { jsPDF } = require('jspdf');
const { addPassangerNoInPolicyNumber } = require('./generatePolicyNumber');
require('jspdf-autotable');

const HEADER_MARGIN = 50;

const TEXT_FONT_SIZE = 8;
const SUBHEADING_FONT_SIZE = 10;
const HEADING_FONT_SIZE = 12;
const FOOTER_MARGIN = 25;

// Function to convert an image URL to base64
async function getBase64FromUrl(url) {
	const response = await fetch(url);
	const arrayBuffer = await response.arrayBuffer();
	const buffer = Buffer.from(arrayBuffer);
	return buffer.toString('base64');
}

const generateCoi = async ({ insurerCode, data }) => {
	if (insurerCode === 'IHO') {
		const doc = new jsPDF('p', 'mm', 'a4');
		const pageWidth = doc.internal.pageSize.getWidth();
		const pageHeight = doc.internal.pageSize.getHeight();
		let passengerCounter = 0;
		const headerImgBase64 = await getBase64FromUrl(
			'https://storage.googleapis.com/coi_templates/IHO/iho-logo.png'
		);
		const signatureImgBase64 = await getBase64FromUrl(
			'https://storage.googleapis.com/coi_templates/IHO/iho-signature.png'
		);
		const stampImgBase64 = await getBase64FromUrl(
			'https://storage.googleapis.com/coi_templates/IHO/iho-stamp.png'
		);

		for (let passenger of data.passengers) {
			passengerCounter++;
			doc
				.setFontSize(HEADING_FONT_SIZE)
				.setTextColor(0, 0, 0)
				.setFont(undefined, 'bold')
				.text('TRAVEL INSURANCE CERTIFICATE', pageWidth / 2, 52, {
					align: 'center',
				});

			// Policy Details Table
			doc.autoTable({
				startY: 60,
				body: [['Policy Details']],
				theme: 'plain',
				styles: {
					halign: 'left',
					fillColor: [94, 128, 63],
					fontSize: SUBHEADING_FONT_SIZE,
					cellPadding: 1,
					fontStyle: 'bold',
					textColor: [255, 255, 255],
				},
			});
			doc.autoTable({
				startY: doc.lastAutoTable.finalY + 1,
				body: [[`Name: ${passenger.firstName} ${passenger.lastName}`]],
				theme: 'plain',
				styles: {
					halign: 'left',
					fontSize: TEXT_FONT_SIZE,
					cellPadding: 1,
					fontStyle: 'bold',
				},
			});
			const policyDetails = [
				[`Product: ${data.policyType}`, `Business Code: ${data.agencyCode}`],
				[
					`Area of Cover: ${
						data?.productCode === 'AHLPLT' ? 'INBOUND' : data.coverage
					}`,
					`Policy Number: ${addPassangerNoInPolicyNumber({
						policy: data.policyNumber,
						passangerNo: passengerCounter,
					})}     ${
						data?.status?.toLowerCase() === 'cancelled'
							? data?.status?.toUpperCase()
							: ''
					}`,
				],
				[
					`Duration (in days): ${data.duration}`,
					`Issuing Date: ${data.issueDate}`,
				],
				[
					`Number of members: ${data.passengers.length}`,
					`Policy Type: ${
						data.duration > 90 ? 'Multiple Trips' : 'Single Journey'
					}`,
				],
				[
					`ID Type: Passport`,
					`Period of cover: ${data.policyStartDate} ${
						data.returnTrip ? `to ${data.policyEndDate}` : ''
					} `,
				],
				[
					`ID Number: ${passenger.passportNumber}`,
					`Nationality: ${passenger.nationality}`,
				],
				[`Email: ${passenger.email}`, `Issued By: ${data.issuedBy}`],
			];
			doc.autoTable({
				startY: doc.lastAutoTable.finalY + 1,
				body: policyDetails.map((row) => row.map((cell) => cell || '')),
				styles: {
					fontSize: TEXT_FONT_SIZE,
					cellPadding: 1,
					fontStyle: 'bold',
					textColor: [0, 0, 0],
				},
				didParseCell: function (data) {
					if (data.cell.raw.includes('CANCELLED')) {
						data.cell.styles.textColor = [255, 0, 0]; // Red color
						data.cell.styles.fontStyle = 'bold'; // Bold font
					}
				},
			});

			// Insured Name Table
			doc.autoTable({
				startY: doc.lastAutoTable.finalY + 10,
				body: [['Insured Member']],
				theme: 'plain',
				styles: {
					halign: 'left',
					fillColor: [94, 128, 63],
					fontSize: SUBHEADING_FONT_SIZE,
					cellPadding: 1,
					fontStyle: 'bold',
					textColor: [255, 255, 255],
				},
			});
			const insuredName = [
				[
					passenger.gender,
					passenger.firstName,
					passenger.lastName,
					passenger.dob,
					passenger.passportNumber,
				],
			];
			doc.autoTable({
				startY: doc.lastAutoTable.finalY + 5,
				head: [
					['Gender', 'First Name', 'Last Name', 'Date of Birth', 'Passport #'],
				],
				body: insuredName.map((row) => row.map((cell) => cell || '')),
				theme: 'grid',
				headStyles: {
					fillColor: null,
					lineWidth: 0.3,
					lineColor: [0, 0, 0],
					textColor: '#000000',
				},
				bodyStyles: {
					lineWidth: 0.3,
					lineColor: [0, 0, 0],
				},
				styles: {
					fontSize: TEXT_FONT_SIZE,
					cellPadding: 1,
					fontStyle: 'bold',
					textColor: '#000000',
				},
			});

			//Benefits Table
			doc.autoTable({
				startY: doc.lastAutoTable.finalY + 10,
				body: [['Policy Benefit and Limits']],
				theme: 'plain',
				styles: {
					halign: 'left',
					fillColor: [94, 128, 63],
					fontSize: SUBHEADING_FONT_SIZE,
					cellPadding: 1,
					fontStyle: 'bold',
					textColor: [255, 255, 255],
				},
			});
			const paidBenefits = data.benefits
				// .filter((b) => b.value !== 'Free')
				.map((b) => [b.item, b.value]);
			// const freeBenefits = data.benefits
			// 	.filter((b) => b.value.trim === 'Included')
			// 	.map((b) => {
			// 		return [
			// 			b.item,
			// 			{
			// 				content: 'Free',
			// 				rowSpan: data.benefits.filter((b) => b.value === 'Free').length,
			// 				valign: 'middle',
			// 			},
			// 		];
			// 	});
			doc.autoTable({
				startY: doc.lastAutoTable.finalY + 5,
				head: [['BENEFITS', 'LIMITS']],
				body: [...paidBenefits],
				theme: 'grid',
				columnStyles: {
					1: { halign: 'center', valign: 'middle' },
				},
				headStyles: {
					fillColor: null,
					lineWidth: 0.3,
					lineColor: [0, 0, 0],
					halign: 'center',
					textColor: '#000000',
				},
				bodyStyles: {
					lineWidth: 0.3,
					lineColor: [0, 0, 0],
				},
				styles: {
					fontSize: TEXT_FONT_SIZE,
					cellPadding: 1,
					fontStyle: 'bold',
					textColor: '#000000',
				},
				margin: { top: HEADER_MARGIN, bottom: FOOTER_MARGIN }, // Set bottom margin to avoid footer overlap
				didDrawPage: (data) => {
					// data.settings.margin.top = HEADER_MARGIN;
					// Draw footer
					// const pageHeight = doc.internal.pageSize.height;
					// const footerY = pageHeight - FOOTER_MARGIN / 2; // Adjust positioning as needed
					// doc.setFontSize(TEXT_FONT_SIZE);
					// doc.text(`Page ${data.pageNumber}`, 10, footerY);
				},
			});

			doc.setFontSize(6);
			doc.text(
				'Above sums insured are per person & per period of cover',
				15,
				doc.lastAutoTable.finalY + 4
			);
			// Important Notes Table
			if (data.productCode === 'AHLPLT') {
				doc.autoTable({
					startY: doc.lastAutoTable.finalY + 10,
					body: [['Important Notes']],
					theme: 'plain',
					styles: {
						halign: 'left',
						fillColor: [94, 128, 63],
						fontSize: SUBHEADING_FONT_SIZE,
						cellPadding: 1,
						fontStyle: 'bold',
						textColor: [255, 255, 255],
					},
					margin: { top: HEADER_MARGIN, bottom: FOOTER_MARGIN },
				});
				const notes = [
					[
						'\u2022 Excess shall vary based on age of the insured. Please refer to the policy wordings for details.',
					],
					[
						'\u2022 If your date of entry to UAE, changes from the dates shown on the certificate of insurance, your coverage dates will be automatically amended to start from the date you entered the UAE (as stamped on your passport or immigration data in case of e-gates entries) or after 60 days from visa start whichever is earlier and run for the same duration as original policy period along with grace period of 10 days on Ahlain platinum plan.',
					],
					[
						'\u2022 Inbound plans having 180 days duration, covers multiple entries to the UAE within the policy period',
					],
				];
				doc.autoTable({
					startY: doc.lastAutoTable.finalY + 2,
					body: notes,
					theme: 'plain',
					styles: {
						fontSize: TEXT_FONT_SIZE,
						cellPadding: 1,
						textColor: '#000000',
					},
					margin: { top: HEADER_MARGIN, bottom: FOOTER_MARGIN },
					// didDrawPage: (data) => {
					// 	data.settings.margin.top = HEADER_MARGIN;
					// },
				});
			}

			// Claim Assistance Table
			let gap = data.productCode === 'INBPLT' ? 5 : 10;
			doc.autoTable({
				startY: doc.lastAutoTable.finalY + gap,
				body: [['General Conditions']],
				theme: 'plain',
				styles: {
					halign: 'left',
					fillColor: [94, 128, 63],
					fontSize: SUBHEADING_FONT_SIZE,
					cellPadding: 1,
					fontStyle: 'bold',
					textColor: [255, 255, 255],
				},
				margin: { top: HEADER_MARGIN, bottom: FOOTER_MARGIN },
			});
			const conditions = [
				[
					'\u2022 This Travel Insurance Certificate contains a summary of cover only.',
				],
				[
					'\u2022 For full terms, conditions and exclusions, please refer to the policy wording',
				],
				[
					'\u2022 Outbound cover is applicable from country of departure, Inbound cover is applicable to travelers visiting United Arab Emirates for a limited duration as specified by the policy',
				],
				[
					'\u2022 Any changes to your policy document shall be requested before policy start date',
				],
				[
					'\u2022 All material facts to be disclosed and failure to do so will invalidate this policy and related covers',
				],
				[
					'\u2022 The scope of cover under the subject policy excludes losses or claims due to incidents occurred within the geographical area of any country declared by the United Nations as a war zone',
				],
				[
					'\u2022 In case of illness due to infectious disease such as Covid-19 in any country apart from the country trip originated from, we shall pay for the emergency, we shall pay for the emergency medical expenses as per the terms and conditions mentioned in the policy wording',
				],
				[
					'\u2022 For Medical Emergencies, please call on below numbers or write to claims@isa-assist.com',
				],
			];
			doc.autoTable({
				startY: doc.lastAutoTable.finalY + 2,
				body: conditions,
				theme: 'plain',
				styles: {
					fontSize: TEXT_FONT_SIZE,
					cellPadding: 1,
					textColor: '#000000',
				},
				margin: { top: HEADER_MARGIN, bottom: FOOTER_MARGIN },
				// didDrawPage: (data) => {
				// 	data.settings.margin.top = HEADER_MARGIN;
				// },
			});
			const claimAssisstance = [
				['WORLDWIDE', '+457 87 23 479'],
				['UK', '+44 1513 2500 56'],
				['USA', '+1 954 239 1266'],
				['UAE', '+971 8000 651 21 26'],
				['THAILAND', '+66 600 035 532'],
				['LEBANON', '+961 1 517 107'],
			];
			doc.autoTable({
				startY: doc.lastAutoTable.finalY + 5,
				tableWidth: 100,
				body: claimAssisstance,
				theme: 'grid',
				styles: {
					fontSize: TEXT_FONT_SIZE,
					cellPadding: 1,
					textColor: '#000000',
					fontStyle: 'bold',
				},
				margin: { top: HEADER_MARGIN, bottom: FOOTER_MARGIN, left: 55 },
				// didDrawPage: (data) => {
				// 	data.settings.margin.top = HEADER_MARGIN;
				// },
			});

			// Removing spaces from SCH product
			let exclusions = [
				'OTBSLV',
				'ELTNMD',
				'SCHPRM',
				'INBPLT',
				'AHLPLT',
			].includes(data.productCode)
				? [
						[
							'\u2022 Sanctions and Limitations Exclusions\nWe shall not be deemed to provide cover and we shall not be liable to pay any claim or provide any benefit hereunder to the extent that the provision of such cover, payment of such claim or provision of such benefit would expose us to any sanctions, prohibitions orestrictions under United Nations resolutions or the trade or the economic sanctions, laws or regulations of the European Union, United Kingdon or United States of America.',
						],
						[
							'\u2022 Applicable Taxes\nYou accept and agree to pay any taxes on this policy, in compliance with the laws and regulations applicable in the territory of sale, including but not limited to value added tax (“VAT”) which are due on your policy. Failure by you to pay any applicable taxes may result in your policy being rendered null and void or cancelled at Insurance House’s discretion.',
						],
						[
							'\u2022 Notes\nCoverage starts when the insured leaves the country of his residence and ceases in case, the insured returns to his country of residence, or number of days elapsed.\nExcess is chargeable depending on the age of the insured. Please refer to the excess table in policy wording documents.',
						],
				  ]
				: [
						[''],
						[''],
						[
							'\u2022 Sanctions and Limitations Exclusions\nWe shall not be deemed to provide cover and we shall not be liable to pay any claim or provide any benefit hereunder to the extent that the provision of such cover, payment of such claim or provision of such benefit would expose us to any sanctions, prohibitions orestrictions under United Nations resolutions or the trade or the economic sanctions, laws or regulations of the European Union, United Kingdon or United States of America.',
						],
						[''],
						[''],
						[''],
						[
							'\u2022 Applicable Taxes\nYou accept and agree to pay any taxes on this policy, in compliance with the laws and regulations applicable in the territory of sale, including but not limited to value added tax (“VAT”) which are due on your policy. Failure by you to pay any applicable taxes may result in your policy being rendered null and void or cancelled at Insurance House’s discretion.',
						],
						[
							'\u2022 Notes\nCoverage starts when the insured leaves the country of his residence and ceases in case, the insured returns to his country of residence, or number of days elapsed.\nExcess is chargeable depending on the age of the insured. Please refer to the excess table in policy wording documents.',
						],
						[''],
						[''],
						[''],
				  ];
			doc.autoTable({
				startY: doc.lastAutoTable.finalY + 5,
				body: exclusions,
				theme: 'plain',
				styles: {
					fontSize: TEXT_FONT_SIZE,
					cellPadding: 1,
					textColor: '#000000',
				},
				margin: { top: HEADER_MARGIN, bottom: FOOTER_MARGIN },
				// didDrawPage: (data) => {
				// 	data.settings.margin.top = HEADER_MARGIN;
				// },
			});

			//Add siugnature text
			doc.setFontSize(TEXT_FONT_SIZE);
			doc.text(
				'Authorized Signatory and Stamp',
				pageWidth - 73,
				doc.lastAutoTable.finalY + 5
			);
			//Add siugnature
			doc.addImage(
				`data:image/png;base64,${signatureImgBase64}`,
				'PNG',
				pageWidth - 40,
				doc.lastAutoTable.finalY + 15,
				25,
				25
			);
			//Add stamp
			doc.addImage(
				`data:image/png;base64,${stampImgBase64}`,
				'PNG',
				pageWidth - 80,
				doc.lastAutoTable.finalY + 10,
				40,
				40
			);
			if (passengerCounter != data.passengers.length) doc.addPage();
		}

		//add QR code and header to all pages except first one
		const pageCount = doc.internal.getNumberOfPages();
		let currentPage = 1;
		while (currentPage <= pageCount) {
			doc.setPage(currentPage);
			// Add header image
			doc.addImage(
				`data:image/png;base64,${headerImgBase64}`,
				'PNG',
				15,
				10,
				40,
				20
			);
			// Add QR code
			if (data.policyQr) {
				doc.addImage(data.policyQr, 'PNG', pageWidth - 45, 7, 25, 25);
				doc
					.setFontSize(10)
					.setTextColor(0, 0, 0)
					.text('Scan to validate', pageWidth - 33, 37, { align: 'center' });
			}
			//add green separator
			doc.setFillColor(94, 128, 63);
			doc.rect(15, 40, pageWidth - 30, 2, 'F');
			//add page numbering
			doc.setPage(currentPage);
			doc.setFontSize(7);
			doc.setTextColor('#4D4E53');
			doc.text(`Page ${currentPage} of ${pageCount}`, 7, 7);
			currentPage++;
		}
		//add footer to all pages
		if (pageCount > 0) {
			let currentPage = 1;
			while (currentPage <= pageCount) {
				//add green separator
				doc.setFillColor(94, 128, 63);
				doc.rect(15, pageHeight - 20, pageWidth - 30, 2, 'F');
				//add footer text
				doc.setPage(currentPage);
				doc.setFontSize(7);
				doc.setTextColor('#4D4E53');
				doc.setFont(undefined, 'normal');
				doc.text(
					'Travel Insurance plans are issued and insured by Insurance House PJSC, licensed by the UAE Insurance Authority, Registration number 89. Registered office at Orjowan Building, Zayed 1st Street, Khalidiya Area, P.O.Box: 129921, Abu Dhabi, U.A.E.',
					pageWidth / 2,
					pageHeight - 15,
					{ maxWidth: pageWidth - 30, align: 'center' }
				);
				doc.setFont(undefined, 'bold');
				doc.text(
					'This Document is not valid without the QR Code with “Green” Status, please scan the QR code on top right corner to know the status of your policy. Do not accept this document without the QR code.',
					pageWidth / 2,
					pageHeight - 8,
					{ maxWidth: pageWidth - 30, align: 'center' }
				);
				//add end of doc
				if (currentPage == pageCount) {
					doc.setFontSize(10);
					doc.text(
						'**END OF DOCUMENT**',
						pageWidth / 2,
						doc.lastAutoTable.finalY + 55,
						{ align: 'center' }
					);
				}

				currentPage++;
			}
		}
		return doc.output('arraybuffer');
	}
	return null;
};

module.exports = generateCoi;
