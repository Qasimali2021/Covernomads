const { ObjectId } = require('mongodb');
const { getCollection } = require('../db');
const moment = require('moment');
const momentTz = require('moment-timezone');
const {
	formatIds,
	getDateRange,
	capitalizeWord,
	getCountryName,
	roundToTwoDecimals,
} = require('../utils.js');
const getProducts = require('../helpers/getProducts.js');
const { generatePolicyNumber } = require('../helpers/generatePolicyNumber.js');
const premiumBreakdown = require('../helpers/premiumBreakdown.js');
const getAddOnPrice = require('../helpers/getAddOnPrice.js');
const QRCode = require('qrcode');
const generateCoi = require('../helpers/generateCoi.js');
const fs = require('fs');
const { compile } = require('handlebars');
const generateInvoice = require('../helpers/generateInvoice.js');
const generateReceipt = require('../helpers/generateReceipt.js');
const { sendEmail } = require('../services/emailingService.js');
const generateUpdatedPolicyNumber = require('../helpers/generateUpdatedPolicyNumber.js');
const calculateAgeFactor = require('../helpers/calculateAgeFactor.js');
const formidable = require('formidable');
const getUpdatedBalance = require('../helpers/getUpdatedBalance.js');
const refundDeductions = require('../helpers/refundDeductions.js');
const { default: axios } = require('axios');

const Policy = getCollection('policies');
const User = getCollection('users');
const Passenger = getCollection('passengers');
const Agency = getCollection('agencies');
const AddOn = getCollection('addOns');
const Wholeseller = getCollection('wholesellers');

// @desc    Gets the products based on parameters
// @route   POST /api/policies/get-products
// @access  PRIVATE - SUPER, STANDARD
const getPolicyProducts = async (req, res) => {
	console.log('Controller Started');
	let agencyId;
	if (req.user) {
		agencyId = req.user.agency.agencyId;
	} else {
		agencyId = req.body.agencyId;
	}
	const { returnTrip, duration, destinationCountry, numOfPax, family } =
		req.body;
	const { products } = await getProducts({
		agencyId,
		returnTrip,
		duration,
		destinationCountry,
		numOfPax,
		family,
	});

	return res.status(200).json({
		products: formatIds(products, 'priceFactor'),
	});
};

const getAllPolicyProducts = async (req, res) => {
	// const agencyId = req.cvnAdmin.cvnAdminId;
	const {
		returnTrip,
		duration,
		destinationCountry,
		numOfPax,
		family,
		agencyId,
	} = req.body;
	const { products } = await getProducts({
		agencyId,
		returnTrip,
		duration,
		destinationCountry,
		numOfPax,
		family,
	});

	return res.status(200).json({
		products: formatIds(products, 'priceFactor'),
	});
};

// @desc    Creates a new policy
// @route   POST /api/policies
// @access  PRIVATE - SUPER, STANDARD
const createPolicy = async (req, res) => {
	const baseUrl = 'https://' + req.get('host');

	let agencyId;
	let userId;
	if (req.user) {
		agencyId = req.user.agency.agencyId;
		userId = req.user.userId;
	} else {
		agencyId = req.body.agencyId;
		userId = req.body.userId;
	}
	// const agencyId = req.user.agency.agencyId;
	// const userId = req.user.userId;
	let totalPremium, premiumExclVat, vat;
	const {
		returnTrip,
		from,
		to,
		departureDate,
		returnDate,
		priceFactorId,
		remarks,
		addOns,
		passengers,
		family,
	} = req.body;
	const duration =
		returnTrip == true
			? moment(returnDate).diff(moment(departureDate), 'days') + 1
			: 1;
	const numOfPax = { children: 0, adults: 0, seniors: 0, superSeniors: 0 };

	//calculate number of passengers
	passengers.map((passenger) => {
		if (passenger.type === 'CHILD') numOfPax.children++;
		else if (passenger.type === 'ADULT') numOfPax.adults++;
		else if (passenger.type === 'SENIOR') numOfPax.seniors++;
		else if (passenger.type === 'SUPER SENIOR') numOfPax.superSeniors++;
	});

	//get product
	const { products } = await getProducts({
		agencyId,
		returnTrip,
		priceFactorId,
		duration,
		destinationCountry: to,
		numOfPax,
		family,
	});
	const foundProduct = products[0];
	if (!foundProduct)
		return res.status(400).json({
			msg: 'Price factor not found. Make sure all the entered details satisfy the provided price factor.',
		});

	const foundAgency = await Agency.findOne({ _id: new ObjectId(agencyId) });

	//set price values
	totalPremium = foundProduct.price.AED;
	premiumExclVat = foundProduct.priceExclVat.AED;
	vat = foundProduct.vat.AED;

	//if addons are provided, add their price to premiums
	if (addOns && addOns.length > 0) {
		const foundAddOns = await AddOn.find({
			_id: { $in: addOns.map((addOn) => new ObjectId(addOn)) },
		}).toArray();
		//some add on is not valid
		if (foundAddOns.length != addOns.length)
			return res.status(400).json({ msg: 'Incorrect add on(s) provided.' });
		totalPremium += getAddOnPrice({
			premium: totalPremium,
			addOns: foundAddOns,
		});
		premiumExclVat += getAddOnPrice({
			premium: premiumExclVat,
			addOns: foundAddOns,
		});
		vat += getAddOnPrice({ premium: vat, addOns: foundAddOns });
	}

	const deductionResponse = await getUpdatedBalance({
		agencyId,
		totalPremium,
		premiumExclVat,
	});
	if (deductionResponse.error)
		return res.status(402).json({ msg: deductionResponse.error });

	const generatedPolicyNumber = await generatePolicyNumber({
		agencyId,
		productCode: foundProduct.product.code,
	});
	const breakdown = await premiumBreakdown({
		premium: premiumExclVat,
		agencyId,
		userId,
	});

	const insertedPolicy = await Policy.insertOne({
		agency: new ObjectId(agencyId),
		createdBy: new ObjectId(userId),
		number: generatedPolicyNumber,
		returnTrip: returnTrip,
		from,
		to,
		departureDate: new Date(departureDate),
		...(returnDate && { returnDate: new Date(returnDate) }),
		priceFactor: new ObjectId(foundProduct._id),
		...(remarks && { remarks }),
		productName: foundProduct.product.name,
		totalPremium: {
			AED: totalPremium,
		},
		premiumExclVat: {
			AED: premiumExclVat,
		},
		vat: {
			AED: vat,
		},
		netPremium: {
			AED: breakdown.netPremium,
		},
		breakdown: {
			cvn: breakdown.cvn,
			wholeseller: breakdown.wholeseller,
			agency: breakdown.agency,
			staff: breakdown.staff,
			psp: breakdown.psp,
		},
		deduction: deductionResponse.deduction,
		...(addOns && { addOns: addOns?.map((addOnId) => new ObjectId(addOnId)) }),
		status: 'confirmed',
		amend: {
			departureDate: false,
			returnDate: false,
		},
		createdAt: new Date(),
		expiresAt: returnTrip
			? new Date(returnDate)
			: moment(departureDate).add(72, 'hours').toDate(),
	});
	await Passenger.insertMany(
		passengers.map((passenger) => {
			return {
				policy: insertedPolicy.insertedId,
				type: passenger.type,
				firstName: passenger.firstName,
				lastName: passenger.lastName,
				gender: passenger.gender,
				nationality: passenger.nationality,
				dob: new Date(passenger.dob),
				passportNumber: passenger.passportNumber,
				countryOfResidence: passenger.countryOfResidence,
				email: passenger.email,
				...(passenger.mobileNumber && { mobileNumber: passenger.mobileNumber }),
				...(passenger.cityOfResidence && {
					cityOfResidence: passenger.cityOfResidence,
				}),
			};
		})
	);

	//update balance values
	const wholesellerValues = deductionResponse.updatedValues.wholeseller;
	const agencyValues = deductionResponse.updatedValues.agency;
	await Wholeseller.findOneAndUpdate(
		{
			_id: new ObjectId(foundAgency.wholeseller),
		},
		{
			$set: {
				...(wholesellerValues.balance != null && {
					balance: parseFloat(Number(wholesellerValues.balance).toFixed(2)),
				}),
			},
		}
	);
	await Agency.findOneAndUpdate(
		{
			_id: new ObjectId(foundAgency._id),
		},
		{
			$set: {
				...(agencyValues.balance != null && {
					balance: parseFloat(Number(agencyValues.balance).toFixed(2)),
				}),
			},
		}
	);

	//return created policy
	const [createdPolicy] = await Policy.aggregate([
		{
			$match: {
				_id: insertedPolicy.insertedId,
			},
		},
		{
			$lookup: {
				from: 'passengers',
				localField: '_id',
				foreignField: 'policy',
				as: 'passengers',
			},
		},
		{
			$limit: 1,
		},
	]).toArray();

	const coiLink = `${baseUrl}/api/policies/coi/${insertedPolicy.insertedId}`;
	const invoiceLink = `${baseUrl}/api/policies/invoice/${insertedPolicy.insertedId}`;
	const receiptLink = `${baseUrl}/api/policies/receipt/${insertedPolicy.insertedId}`;
	const termsAndConditionsLink = foundProduct.product.termsAndConditions;

	//send res to close req
	res.status(200).json({
		msg: 'Policy created.',
		policy: {
			...createdPolicy,
			coi: coiLink,
			invoice: invoiceLink,
			receipt: receiptLink,
			termsAndConditions: termsAndConditionsLink,
		},
	});

	//construct and send email
	const source = fs.readFileSync(
		`${process.cwd()}/templates/PolicyCreationEmail.html`,
		'utf8'
	);
	const template = compile(source);
	const replacements = {
		firstName: createdPolicy.passengers[0].firstName,
		lastName: createdPolicy.passengers[0].lastName,
		productName: createdPolicy.productName,
		policyNumber: createdPolicy.number,
		policyStartDate: moment(createdPolicy.departureDate).format('DD/MM/YYYY'),
		policyEndDate: moment(createdPolicy.expiresAt).format('DD/MM/YYYY'),
		coiLink,
		invoiceLink,
		receiptLink,
		termsAndConditionsLink,
	};
	const html = template(replacements);

	const { error } = await sendEmail({
		to: [...new Set(passengers.map((p) => p.email))],
		subject: `Your Travel Insurance Confirmation - No. ${createdPolicy.number}`,
		text: `You're covered!`,
		html,
	});
	if (error) console.error(error);
	return;
};

// @desc    Returns policies
// @route   POST /api/policies/:page
// @access  PRIVATE - SUPER, STANDARD / WHOLESELLER, ADMIN
const getPolicies = async (req, res) => {
	const baseUrl = 'https://' + req.get('host');
	console.log(req.wholesellerAdmin);
	const userType = req.user
		? 'USER'
		: req.wholesellerAdmin
		? 'WHOLESELLER'
		: 'ADMIN';
	const page = parseInt(req.params.page);
	const {
		status,
		productCode,
		number,
		createdBy,
		returnTrip,
		from,
		to,
		leadFirstName,
		leadLastName,
		departureDateFrom,
		departureDateTo,
		bookingDateFrom,
		bookingDateTo,
		timezone,
	} = req.query;

	const PAGE_SIZE = 20;
	const skip = page * PAGE_SIZE;

	const bookingDateRange = {
		start: momentTz.tz(bookingDateFrom, timezone).startOf('day').toDate(),
		end: momentTz.tz(bookingDateTo, timezone).endOf('day').toDate(),
	};
	const departureDateRange = getDateRange({
		from: departureDateFrom,
		to: departureDateTo,
	});

	//generate lookup pipeline
	const lookupPipeline = [
		{
			$lookup: {
				from: 'agencies',
				localField: 'agency',
				foreignField: '_id',
				as: 'agency',
			},
		},
		{ $addFields: { agency: { $arrayElemAt: ['$agency', 0] } } },
		{
			$lookup: {
				from: 'users',
				localField: 'createdBy',
				foreignField: '_id',
				as: 'createdBy',
			},
		},
		{ $addFields: { createdBy: { $arrayElemAt: ['$createdBy', 0] } } },
		{
			$lookup: {
				from: 'priceFactors',
				localField: 'priceFactor',
				foreignField: '_id',
				as: 'priceFactor',
			},
		},
		{ $addFields: { priceFactor: { $arrayElemAt: ['$priceFactor', 0] } } },
		{
			$lookup: {
				from: 'products',
				localField: 'priceFactor.product',
				foreignField: '_id',
				as: 'product',
			},
		},
		{ $addFields: { product: { $arrayElemAt: ['$product', 0] } } },
		{
			$lookup: {
				from: 'passengers',
				localField: '_id',
				foreignField: 'policy',
				as: 'passengers',
			},
		},
		{ $addFields: { policyHolder: { $arrayElemAt: ['$passengers', 0] } } },
	];

	console.log(userType);
	//generate query pipeline
	const queryPipeline = [
		{
			$match: {
				...(userType === 'USER' && {
					'agency._id': new ObjectId(req.user.agency.agencyId),
					...(req.user.permission == 'STANDARD' && {
						'createdBy._id': new ObjectId(req.user.userId),
					}),
					...(req.user.permission == 'SUPER' &&
						createdBy && {
							'createdBy._id': new ObjectId(createdBy),
						}),
				}),
				...(userType === 'WHOLESELLER' && {
					...(req.query.agencyId &&
						req.query.agencyId !== 'all' && {
							'agency._id': new ObjectId(req.query.agencyId),
						}),
					'agency.wholeseller': new ObjectId(
						req.wholesellerAdmin.wholesellerId
					),
					...(createdBy && {
						'createdBy._id': new ObjectId(createdBy),
					}),
				}),
				...(userType === 'ADMIN' && {
					...(req.query.partners === 'true'
						? { partner: { $exists: true } }
						: req.query.agencyId &&
						  req.query.agencyId !== 'all' && {
								'agency._id': new ObjectId(req.query.agencyId),
						  }),
					...(req.query.wholesellerId &&
						req.query.wholesellerId !== 'all' && {
							'agency.wholeseller': new ObjectId(req.query.wholesellerId),
						}),
					...(createdBy && {
						'createdBy._id': new ObjectId(createdBy),
					}),
				}),
				...(status && { status }),
				...(productCode && { 'product.code': productCode }),
				...(number && {
					number: new RegExp(number, 'i'),
				}),
				...(returnTrip != null && { returnTrip: returnTrip == 'true' }),
				...(from && { from }),
				...(to && { to }),
				...(leadFirstName && {
					'policyHolder.firstName': new RegExp(leadFirstName, 'i'),
				}),
				...(leadLastName && {
					'policyHolder.lastName': new RegExp(leadLastName, 'i'),
				}),
				...((bookingDateFrom || bookingDateTo) && {
					createdAt: {
						...(bookingDateFrom && { $gte: bookingDateRange.start }),
						...(bookingDateTo && { $lte: bookingDateRange.end }),
					},
				}),
				...((departureDateFrom || departureDateTo) && {
					departureDate: {
						...(departureDateFrom && { $gte: departureDateRange.start }),
						...(departureDateTo && { $lte: departureDateRange.end }),
					},
				}),
			},
		},
	];

	//count total number of docs that fit query
	const policyCount = await Policy.aggregate([
		...lookupPipeline,
		...queryPipeline,
		{
			$group: {
				_id: null,
				count: { $sum: 1 },
			},
		},
		{
			$project: {
				_id: 0,
				totalPolicies: '$count',
			},
		},
	]).toArray();

	//calculate pagination vars
	const totalPolicies = policyCount.pop()?.totalPolicies || 0;
	const totalPages = Math.ceil(totalPolicies / PAGE_SIZE);
	const nextPage = page + 1 >= totalPages ? null : page + 1;
	const prevPage = page - 1 < 0 ? null : page - 1;

	//retrieve paginated documents
	const policies = await Policy.aggregate([
		...lookupPipeline,
		...queryPipeline,
		{
			$project: {
				breakdown: 0,
				addOns: 0,
				priceFactor: 0,
				productName: 0,
				passengers: 0,
				'createdBy.password': 0,
				'product.benefits': 0,
			},
		},
		{
			$addFields: {
				coi: {
					$concat: [`${baseUrl}/api/policies/coi/`, { $toString: '$_id' }],
				},
				invoice: {
					$concat: [`${baseUrl}/api/policies/invoice/`, { $toString: '$_id' }],
				},
				receipt: {
					$concat: [`${baseUrl}/api/policies/receipt/`, { $toString: '$_id' }],
				},
			},
		},
		{ $sort: { createdAt: -1 } },
		{ $skip: skip },
		{ $limit: PAGE_SIZE },
	]).toArray();

	return res.status(200).json({
		policies,
		pagination: {
			totalRecords: totalPolicies,
			totalPages,
			currentPage: page,
			nextPage,
			prevPage,
		},
	});
};

// @desc    Return COI pdf file
// @route   GET /api/policies/coi/:policyId
// @access  PUBLIC
const getPolicyCoi = async (req, res) => {
	const baseUrl = 'https://' + req.get('host');
	const { policyId } = req.params;

	const [foundPolicy] = await Policy.aggregate([
		{
			$match: {
				_id: new ObjectId(policyId),
			},
		},
		{
			$addFields: {
				associatedEntityType: {
					$cond: {
						if: { $not: ['$agency'] },
						then: 'partner',
						else: 'agency',
					},
				},
				associatedEntity: { $ifNull: ['$agency', '$partners'] },
			},
		},
		{
			$facet: {
				agencyData: [
					{ $match: { associatedEntityType: 'agency' } },
					{
						$lookup: {
							from: 'agencies',
							localField: 'agency',
							foreignField: '_id',
							as: 'associatedEntity',
						},
					},
					{
						$addFields: {
							associatedEntity: { $arrayElemAt: ['$associatedEntity', 0] },
						},
					},
				],
				partner: [
					// { $match: { associatedEntityType: 'partner' } },
					{
						$lookup: {
							from: 'partners',
							localField: 'partner',
							foreignField: '_id',
							as: 'associatedEntity',
						},
					},
					{
						$addFields: {
							associatedEntity: { $arrayElemAt: ['$associatedEntity', 0] },
						},
					},
				],
			},
		},
		{ $addFields: { agency: { $arrayElemAt: ['$agency', 0] } } },
		{
			$lookup: {
				from: 'insurers',
				localField: 'agency.insurer',
				foreignField: '_id',
				as: 'insurer',
			},
		},
		{ $addFields: { insurer: { $arrayElemAt: ['$insurer', 0] } } },
		{
			$lookup: {
				from: 'passengers',
				localField: '_id',
				foreignField: 'policy',
				as: 'passengers',
			},
		},
		{
			$lookup: {
				from: 'priceFactors',
				localField: 'priceFactor',
				foreignField: '_id',
				as: 'priceFactor',
			},
		},
		{ $addFields: { priceFactor: { $arrayElemAt: ['$priceFactor', 0] } } },
		{
			$lookup: {
				from: 'products',
				localField: 'priceFactor.product',
				foreignField: '_id',
				as: 'product',
			},
		},
		{ $addFields: { product: { $arrayElemAt: ['$product', 0] } } },
		{
			$lookup: {
				from: 'coverages',
				localField: 'priceFactor.coverage',
				foreignField: '_id',
				as: 'coverage',
			},
		},
		{ $addFields: { coverage: { $arrayElemAt: ['$coverage', 0] } } },
		{
			$lookup: {
				from: 'addOns',
				localField: 'addOns',
				foreignField: '_id',
				as: 'addOns',
			},
		},
		{
			$lookup: {
				from: 'users',
				localField: 'createdBy',
				foreignField: '_id',
				as: 'createdBy',
			},
		},
		{ $addFields: { createdBy: { $arrayElemAt: ['$createdBy', 0] } } },
		{
			$limit: 1,
		},
	]).toArray();
	if (!foundPolicy) return res.status(404).json({ msg: 'Policy not found.' });

	console.log(foundPolicy);
	const qrCodeBuffer = await QRCode.toDataURL(
		`${baseUrl}/api/policies/verify/${foundPolicy._id}`
	);
	//constructing add ons string
	let addOnStr = foundPolicy.addOns ? '' : 'None';
	foundPolicy.addOns?.map((addOn) => (addOnStr += `${addOn.label}; `));
	const pdfBuffer = await generateCoi({
		insurerCode: foundPolicy.insurer.code,
		data: {
			policyQr: qrCodeBuffer,
			policyType: `Travel Insurance - ${foundPolicy.product.name}`,
			productCode: `${foundPolicy.product.code}`,
			addOns: addOnStr,
			policyNumber: foundPolicy.number,
			status: foundPolicy.status,
			agencyCode: foundPolicy?.agency?.code,
			issuedBy: `${foundPolicy.createdBy.firstName} ${foundPolicy.createdBy.lastName}`,
			issueDate: moment(foundPolicy.createdAt).format('DD/MM/YYYY'),
			returnTrip: foundPolicy.returnTrip,
			// duration: foundPolicy.priceFactor.duration.max,
			duration: foundPolicy.returnTrip
				? moment(foundPolicy.returnDate).diff(
						moment(foundPolicy.departureDate),
						'days'
				  ) + 1
				: 'NA',
			coverage: foundPolicy.coverage.name,
			destinationCountry: `${foundPolicy.to} - ${getCountryName(
				foundPolicy.to
			)}`,
			policyStartDate: moment(foundPolicy.departureDate).format('DD/MM/YYYY'),
			policyEndDate: moment(foundPolicy.returnDate).format('DD/MM/YYYY'),
			passengers: foundPolicy.passengers.map((passenger) => {
				return {
					...passenger,
					dob: moment(passenger.dob).format('DD/MM/YYYY'),
					gender: capitalizeWord(passenger.gender),
					nationality: `${passenger.nationality} - ${getCountryName(
						passenger.nationality
					)}`,
					countryOfResidence: `${
						passenger.countryOfResidence
					} - ${getCountryName(passenger.countryOfResidence)}`,
				};
			}),
			benefits: foundPolicy.product.benefits,
		},
	});
	res.setHeader('Content-Type', 'application/pdf');
	res.setHeader('Content-Disposition', 'attachment; filename=certificate.pdf');
	return res.send(Buffer.from(pdfBuffer));
};

// @desc    Return tax invoice pdf file
// @route   GET /api/policies/invoice/:policyId
// @access  PUBLIC
const getPolicyInvoice = async (req, res) => {
	const { policyId } = req.params;

	const [foundPolicy] = await Policy.aggregate([
		{
			$match: {
				_id: new ObjectId(policyId),
			},
		},
		{
			$lookup: {
				from: 'agencies',
				localField: 'agency',
				foreignField: '_id',
				as: 'agency',
			},
		},
		{ $addFields: { agency: { $arrayElemAt: ['$agency', 0] } } },
		{
			$lookup: {
				from: 'insurers',
				localField: 'agency.insurer',
				foreignField: '_id',
				as: 'insurer',
			},
		},
		{ $addFields: { insurer: { $arrayElemAt: ['$insurer', 0] } } },
		{
			$lookup: {
				from: 'passengers',
				localField: '_id',
				foreignField: 'policy',
				as: 'passengers',
			},
		},
		{
			$lookup: {
				from: 'priceFactors',
				localField: 'priceFactor',
				foreignField: '_id',
				as: 'priceFactor',
			},
		},
		{ $addFields: { priceFactor: { $arrayElemAt: ['$priceFactor', 0] } } },
		{
			$lookup: {
				from: 'products',
				localField: 'priceFactor.product',
				foreignField: '_id',
				as: 'product',
			},
		},
		{ $addFields: { product: { $arrayElemAt: ['$product', 0] } } },
		{
			$limit: 1,
		},
	]).toArray();
	if (!foundPolicy) return res.status(404).json({ msg: 'Policy not found.' });

	const pdfBuffer = await generateInvoice({
		insurerCode: foundPolicy.insurer.code,
		data: {
			policyNumber: foundPolicy.number,
			issueDate: moment(foundPolicy.createdAt).format('DD/MM/YYYY'),
			expiryDate: moment(foundPolicy.expiresAt).format('DD/MM/YYYY'),
			policyHolder: {
				...foundPolicy.passengers[0],
				dob: moment(foundPolicy.passengers[0]?.dob).format('DD/MM/YYYY'),
			},
			productName: foundPolicy.product.name,
			unitPremium: roundToTwoDecimals(
				foundPolicy.totalPremium.AED - foundPolicy.vat.AED
			),
			totalPremium: roundToTwoDecimals(foundPolicy.totalPremium.AED),
			totalVat: roundToTwoDecimals(foundPolicy.vat.AED),
			taxRate: '5%',
		},
	});
	res.setHeader('Content-Type', 'application/pdf');
	res.setHeader('Content-Disposition', 'attachment; filename=invoice.pdf');
	return res.send(Buffer.from(pdfBuffer));
};

// @desc    Return receipt pdf file
// @route   GET /api/policies/receipt/:policyId
// @access  PUBLIC
const getPolicyReceipt = async (req, res) => {
	const { policyId } = req.params;

	const [foundPolicy] = await Policy.aggregate([
		{
			$match: {
				_id: new ObjectId(policyId),
			},
		},
		{
			$lookup: {
				from: 'agencies',
				localField: 'agency',
				foreignField: '_id',
				as: 'agency',
			},
		},
		{ $addFields: { agency: { $arrayElemAt: ['$agency', 0] } } },
		{
			$lookup: {
				from: 'insurers',
				localField: 'agency.insurer',
				foreignField: '_id',
				as: 'insurer',
			},
		},
		{ $addFields: { insurer: { $arrayElemAt: ['$insurer', 0] } } },
		{
			$lookup: {
				from: 'passengers',
				localField: '_id',
				foreignField: 'policy',
				as: 'passengers',
			},
		},
		{
			$lookup: {
				from: 'priceFactors',
				localField: 'priceFactor',
				foreignField: '_id',
				as: 'priceFactor',
			},
		},
		{ $addFields: { priceFactor: { $arrayElemAt: ['$priceFactor', 0] } } },
		{
			$lookup: {
				from: 'products',
				localField: 'priceFactor.product',
				foreignField: '_id',
				as: 'product',
			},
		},
		{ $addFields: { product: { $arrayElemAt: ['$product', 0] } } },
		{
			$lookup: {
				from: 'coverages',
				localField: 'priceFactor.coverage',
				foreignField: '_id',
				as: 'coverage',
			},
		},
		{ $addFields: { coverage: { $arrayElemAt: ['$coverage', 0] } } },
		{
			$limit: 1,
		},
	]).toArray();
	if (!foundPolicy) return res.status(404).json({ msg: 'Policy not found.' });

	const pdfBuffer = await generateReceipt({
		insurerCode: foundPolicy.insurer.code,
		data: {
			policyNumber: foundPolicy.number,
			policyHolder: {
				...foundPolicy.passengers[0],
				dob: moment(foundPolicy.passengers[0]?.dob).format('DD/MM/YYYY'),
			},
			issueDate: moment(foundPolicy.createdAt).format('DD/MM/YYYY'),
			totalPremium: roundToTwoDecimals(foundPolicy.totalPremium.AED),
		},
	});
	res.setHeader('Content-Type', 'application/pdf');
	res.setHeader('Content-Disposition', 'attachment; filename=receipt.pdf');
	return res.send(Buffer.from(pdfBuffer));
};

// @desc   Verifies COI policy
// @route   GET /api/policies/verify/:policyId
// @access  PUBLIC
const verifyPolicyCoi = async (req, res) => {
	const { policyId } = req.params;

	const [foundPolicy] = await Policy.aggregate([
		{
			$match: {
				_id: new ObjectId(policyId),
			},
		},
		{
			$lookup: {
				from: 'passengers',
				localField: '_id',
				foreignField: 'policy',
				as: 'passengers',
			},
		},
		{
			$lookup: {
				from: 'priceFactors',
				localField: 'priceFactor',
				foreignField: '_id',
				as: 'priceFactor',
			},
		},
		{ $addFields: { priceFactor: { $arrayElemAt: ['$priceFactor', 0] } } },
		{
			$lookup: {
				from: 'products',
				localField: 'priceFactor.product',
				foreignField: '_id',
				as: 'product',
			},
		},
		{ $addFields: { product: { $arrayElemAt: ['$product', 0] } } },
		{
			$lookup: {
				from: 'coverages',
				localField: 'priceFactor.coverage',
				foreignField: '_id',
				as: 'coverage',
			},
		},
		{ $addFields: { coverage: { $arrayElemAt: ['$coverage', 0] } } },
		{
			$limit: 1,
		},
	]).toArray();
	if (!foundPolicy) return res.status(404).json({ msg: 'Policy not found.' });

	const source = fs.readFileSync(
		`${process.cwd()}/templates/PolicyVerification.html`,
		'utf8'
	);

	const policyEndDate = foundPolicy.returnTrip
		? moment(foundPolicy.returnDate).format('DD MMMM YYYY')
		: moment(foundPolicy.createdAt).add(3, 'days').format('DD MMMM YYYY');

	const template = compile(source);
	const replacements = {
		isValid:
			!moment().isAfter(moment(policyEndDate)) &&
			foundPolicy.status !== 'cancelled',
		logo: 'https://storage.googleapis.com/coi_templates/IHO/iho-logo.png',
		policyType: `Travel Insurance - ${foundPolicy.product.name}`,
		policyNumber: foundPolicy.number,
		policyHolder: {
			...foundPolicy.passengers[0],
			dob: moment(foundPolicy.passengers[0]?.dob).format('DD/MM/YYYY'),
		},
		passengers: foundPolicy.passengers.slice(1).map((passenger, i) => {
			return {
				...passenger,
				number: i + 1,
				dob: moment(passenger.dob).format('DD/MM/YYYY'),
			};
		}),
		issueDate: moment(foundPolicy.createdAt).format('DD MMMM YYYY'),
		departureDate: moment(foundPolicy.departureDate).format('DD MMMM YYYY'),
		policyEndDate: moment(foundPolicy.expiresAt).format('DD MMMM YYYY'),
		coverage: foundPolicy.to === 'ARE' ? 'ARE' : foundPolicy.coverage.name,
		duration: foundPolicy.priceFactor.duration.max,
	};
	const html = template(replacements);

	return res.send(html);
};

// @desc   	Gets filtered policies for CVN Admin on behalf of Wholesaler, Agency or User
// @route   GET /api/policies/get-policies
// @access  ADMIN
const getFilteredPolicies = async (req, res) => {
	const { agencyId, wholesellerId } = req.query;

	if (wholesellerId && !agencyId) {
		const foundAgency = await Agency.find({
			wholeseller: new ObjectId(wholesellerId),
		}).toArray();
		if (!foundAgency) return res.status(404).json({ msg: 'No agency found.' });

		const foundPolicies = await Policy.find({
			agency: { $in: foundAgency.map((agency) => agency._id) },
		}).toArray();

		if (!foundPolicies)
			return res.status(404).json({ msg: 'No policy found.' });

		return res.status(200).json({ policies: foundPolicies });
	}

	if (wholesellerId && (agencyId || agencyId === 'all')) {
		const foundPolicies = await Policy.find({
			agency: new ObjectId(agencyId),
		}).toArray();

		if (!foundPolicies)
			return res.status(404).json({ msg: 'No policy found.' });

		return res.status(200).json({ policies: foundPolicies });
	}
};

// @desc   	Updates a policy
// @route   PATCH /api/policies/:policyId
// @access  PRIVATE - SUPER, STANDARD
const updatePolicy = async (req, res) => {
	const { policyId } = req.params;
	const {
		departureDate,
		returnDate,
		gender,
		nationality,
		agency,
		passport,
		dob,
		policyHolderFirstName,
		policyHolderLastName,
	} = req.body;
	let agencyId;
	agencyId = agency;

	const foundPolicy = await Policy.findOne({
		_id: new ObjectId(policyId),
		agency: new ObjectId(agencyId),
	});
	if (!foundPolicy) return res.status(404).json({ msg: 'Policy not found.' });

	const foundPassenger = await Passenger.find({
		policy: foundPolicy._id,
	}).toArray();

	if (!foundPassenger)
		return res.status(404).json({ msg: 'No passengers found.' });

	await Passenger.updateOne(
		{
			policy: foundPolicy._id,
			firstName: policyHolderFirstName,
			lastName: policyHolderLastName,
		},
		{
			$set: {
				gender: gender.toUpperCase(),
				nationality,
				dob: new Date(dob),
				passportNumber: passport,
			},
		}
	);

	//re-calculate dates
	const tripDuration = foundPolicy.returnTrip
		? moment(foundPolicy.returnDate).diff(
				moment(foundPolicy.departureDate),
				'days'
		  )
		: 1;
	const updatedReturnDate = moment(departureDate)
		.add(tripDuration, 'days')
		.format('YYYY-MM-DD');
	const updatedExpiryDate = foundPolicy.returnTrip
		? new Date(updatedReturnDate)
		: moment(departureDate).add(3, 'days').format('YYYY-MM-DD');

	if (
		!foundPolicy.amend.departureDate &&
		moment(foundPolicy.departureDate).format('YYYY-MM-DD') != departureDate
	) {
		await Policy.updateOne(
			{ _id: foundPolicy._id },
			{
				$set: {
					'amend.departureDate': true,
				},
			}
		);
	}

	if (
		!foundPolicy.amend.returnDate &&
		moment(foundPolicy.returnDate).format('YYYY-MM-DD') != returnDate
	) {
		await Policy.updateOne(
			{ _id: foundPolicy._id },
			{
				$set: {
					'amend.returnDate': true,
				},
			}
		);
	}

	//push update
	await Policy.findOneAndUpdate(
		{ _id: foundPolicy._id },
		{
			$set: {
				number: generateUpdatedPolicyNumber({
					policyNumber: foundPolicy.number,
				}),
				departureDate: new Date(departureDate),
				...(foundPolicy.returnTrip && {
					returnDate: new Date(updatedReturnDate),
				}),
				returnDate: new Date(returnDate),
				expiresAt: new Date(updatedExpiryDate),
				updatedAt: new Date(),
			},
		}
	);
	//get updated doc
	const policyAggregationRes = await Policy.aggregate([
		{
			$match: {
				_id: new ObjectId(policyId),
				agency: new ObjectId(agencyId),
			},
		},
		{
			$lookup: {
				from: 'priceFactors',
				localField: 'priceFactor',
				foreignField: '_id',
				as: 'priceFactor',
			},
		},
		{ $addFields: { priceFactor: { $arrayElemAt: ['$priceFactor', 0] } } },
		{
			$lookup: {
				from: 'products',
				localField: 'priceFactor.product',
				foreignField: '_id',
				as: 'product',
			},
		},
		{ $addFields: { product: { $arrayElemAt: ['$product', 0] } } },
		{
			$lookup: {
				from: 'passengers',
				localField: '_id',
				foreignField: 'policy',
				as: 'passengers',
			},
		},
	]).toArray();
	const updatedPolicy = policyAggregationRes.pop();

	res
		.status(200)
		.json({ msg: 'Policy updated successfully.', policy: updatedPolicy });
	return;
};

// @desc   	Send policy confirmation email to policy holder
// @route   POST /api/policies/email/:policyId
// @access  PRIVATE - SUPER, STANDARD
const emailPolicy = async (req, res) => {
	const baseUrl = 'https://' + req.get('host');
	const { policyId } = req.params;
	const { email } = req.body;
	// const agencyId = req.user.agency.agencyId;
	const policy = await Policy.findOne({ _id: new ObjectId(policyId) });
	if (!policy) {
		return res.status(400).json({ mes: 'Policy not found' });
	}
	const agencyId = policy.agency;
	const policyAggregationRes = await Policy.aggregate([
		{
			$match: {
				_id: new ObjectId(policyId),
				agency: new ObjectId(agencyId),
			},
		},
		{
			$lookup: {
				from: 'priceFactors',
				localField: 'priceFactor',
				foreignField: '_id',
				as: 'priceFactor',
			},
		},
		{ $addFields: { priceFactor: { $arrayElemAt: ['$priceFactor', 0] } } },
		{
			$lookup: {
				from: 'products',
				localField: 'priceFactor.product',
				foreignField: '_id',
				as: 'product',
			},
		},
		{ $addFields: { product: { $arrayElemAt: ['$product', 0] } } },
		{
			$lookup: {
				from: 'passengers',
				localField: '_id',
				foreignField: 'policy',
				as: 'passengers',
			},
		},
	]).toArray();
	const foundPolicy = policyAggregationRes.pop();
	if (!foundPolicy) return res.status(404).json({ msg: 'Policy not found.' });
	if (foundPolicy.status === 'cancelled') {
		//construct and send email
		const source = fs.readFileSync(
			`${process.cwd()}/templates/CancelPolicyConfirmEmail.html`,
			'utf8'
		);
		const template = compile(source);
		const replacements = {
			policyNumber: foundPolicy.number,
			coiLink: `${baseUrl}/api/policies/coi/${foundPolicy._id}`,
		};
		const html = template(replacements);
		const { error } = await sendEmail({
			to: email,
			subject: `Cancellation Notification: ${foundPolicy.number} has been cancelled`,
			text: `You're covered!`,
			html,
		});
		if (error)
			return res.status(500).json({
				msg: 'Something went wrong while sending email.',
				details: error,
			});
		return res.status(200).json({ msg: 'Policy emailed successfully.' });
	}

	const coiLink = `${baseUrl}/api/policies/coi/${foundPolicy._id}`;
	const invoiceLink = `${baseUrl}/api/policies/invoice/${foundPolicy._id}`;
	const receiptLink = `${baseUrl}/api/policies/receipt/${foundPolicy._id}`;
	const termsAndConditionsLink = foundPolicy.product.termsAndConditions;

	//construct and send email
	const source = fs.readFileSync(
		`${process.cwd()}/templates/PolicyCreationEmail.html`,
		'utf8'
	);
	const template = compile(source);
	const replacements = {
		firstName: foundPolicy.passengers[0].firstName,
		lastName: foundPolicy.passengers[0].lastName,
		productName: foundPolicy.productName,
		policyNumber: foundPolicy.number,
		policyStartDate: moment(foundPolicy.departureDate).format('DD/MM/YYYY'),
		policyEndDate: moment(foundPolicy.expiresAt).format('DD/MM/YYYY'),
		coiLink,
		invoiceLink,
		receiptLink,
		termsAndConditionsLink,
	};
	const html = template(replacements);

	const { error } = await sendEmail({
		to: email,
		subject: `Your Travel Insurance Confirmation - No. ${foundPolicy.number}`,
		text: `You're covered!`,
		html,
	});
	if (error)
		return res.status(500).json({
			msg: 'Something went wrong while sending email.',
			details: error,
		});
	return res.status(200).json({ msg: 'Policy emailed successfully.' });
};

// @desc   	Raises a ticket with CVN team
// @route   POST /api/policies/ticket/:policyId
// @access  PRIVATE - SUPER, STANDARD
const policyTicket = async (req, res) => {
	const agencyId = req.user.agency.agencyId;
	const { policyId } = req.params;

	const form = new formidable.IncomingForm();
	const parseForm = () => {
		return new Promise((resolve, reject) => {
			form.parse(req, (err, fields, files) => {
				if (err) {
					reject(err);
				} else {
					resolve({ fields, files });
				}
			});
		});
	};

	try {
		const { fields, files } = await parseForm();
		const subject = fields.subject;
		const message = fields.message;
		const file = files.file;

		const foundPolicy = await Policy.findOne({
			_id: new ObjectId(policyId),
			agency: new ObjectId(agencyId),
		});
		if (!foundPolicy) return res.status(404).json({ msg: 'Policy not found.' });

		// cancellation
		await Policy.updateOne(
			{
				_id: new ObjectId(policyId),
				agency: new ObjectId(agencyId),
			},
			{
				$set: {
					cancellation: true,
				},
			}
		);
		const { error } = await sendEmail({
			to: 'contact@covernomads.com',
			cc: ['sanjay.dubey@isa-assist.com', 'preethy@covernomads.com'],
			subject: subject[0],
			text: `Ticket for ${foundPolicy.number}\n\n Agent message:\n ${message}`,
			attachments: [
				{
					filename: file[0].originalFilename,
					contentType: file[0].mimetype,
					content: fs.readFileSync(file[0].filepath),
					contentDisposition: 'attachment',
				},
			],
		});
		if (error)
			return res.status(500).json({
				msg: 'Something went wrong while sending email.',
				details: error,
			});
		return res.status(200).json({ msg: 'Ticket raised successfully.' });
	} catch (error) {
		console.error(error);
	}
};

// @desc   	Cancel policy based on some rules
// @route   POST /api/policies/update-policy-status
// @access  ADMIN
const updatePolicyStatus = async (req, res) => {
	const { cancellation, status, policyId, type } = req.body;
	const foundPolicy = await Policy.findOne({ _id: new ObjectId(policyId) });
	const baseUrl =
		req.get('host') === 'localhost:4000'
			? 'http://' + req.get('host')
			: 'https://' + req.get('host');
	if (!foundPolicy) return res.status(404).json({ msg: 'Policy not found.' });
	if (type === 'accept') {
		const foundUser = await User.findOne({ _id: foundPolicy?.createdBy });
		if (!foundUser) return res.status(404).json({ msg: 'User not found.' });
		await Policy.updateOne(
			{ _id: new ObjectId(policyId) },
			{
				$set: {
					cancellation,
					status,
					'totalPremium.AED': 0,
					'premiumExclVat.AED': 0,
					'vat.AED': 0,
					'netPremium.AED': 0,
					'breakdown.cvn.value': 0,
					'breakdown.wholeseller.value': 0,
					'breakdown.agency.value': 0,
					'breakdown.staff.value': 0,
					'breakdown.psp.value': 0,
				},
			}
		);
		//construct and send email
		const source = fs.readFileSync(
			`${process.cwd()}/templates/CancelPolicyConfirmEmail.html`,
			'utf8'
		);
		const template = compile(source);
		const replacements = {
			policyNumber: foundPolicy.number,
			coiLink: `${baseUrl}/api/policies/coi/${foundPolicy._id}`,
		};
		const html = template(replacements);
		const { error } = await sendEmail({
			to: foundUser?.email,
			cc: ['Sanjay.dubey@isa-assist.com', 'preethy@covernomads.com'],
			subject: `Cancellation Notification: ${foundPolicy.number} has been cancelled`,
			text: `You're covered!`,
			html,
		});
		if (error)
			return res.status(500).json({
				msg: 'Something went wrong while sending email.',
				details: error,
			});

		return res
			.status(200)
			.send({ msg: 'Policy status and cancellation updated successfully.' });
	}

	await Policy.updateOne(
		{ _id: new ObjectId(policyId) },
		{ $set: { cancellation } }
	);

	return res.status(200).send({ msg: 'Cancellation updated successfully.' });
};

// @desc   	Cancel policy based on some rules
// @route   POST /api/policies/cancel/:policyId
// @access  INTERNAL
const cancelPolicy = async (req, res) => {
	const { policyId } = req.params;
	const [foundPolicy] = await Policy.aggregate([
		{
			$match: {
				_id: new ObjectId(policyId),
			},
		},
		{
			$lookup: {
				from: 'priceFactors',
				localField: 'priceFactor',
				foreignField: '_id',
				as: 'priceFactor',
			},
		},
		{
			$lookup: {
				from: 'products',
				localField: 'priceFactor.product',
				foreignField: '_id',
				as: 'product',
			},
		},
		{
			$addFields: {
				product: { $arrayElemAt: ['$product', 0] },
				priceFactor: { $arrayElemAt: ['$priceFactor', 0] },
			},
		},
		{
			$limit: 1,
		},
	]).toArray();
	if (!foundPolicy) return res.status(404).json({ msg: 'Policy not found.' });

	if (foundPolicy.product.code === 'OTBSLV')
		return res.status(400).json({ msg: 'SLV product cannot be cancelled.' });

	if (moment(foundPolicy.departureDate).isBefore(moment()))
		return res.status(400).json({ msg: 'Policy departure date passed.' });

	//refund deducted amounts
	if (foundPolicy.deduction)
		await refundDeductions({
			agencyId: foundPolicy?.agency,
			deduction: foundPolicy.deduction,
		});
	//cancel policy
	await Policy.findOneAndUpdate(
		{ _id: new ObjectId(policyId) },
		{ $set: { status: 'cancelled' } }
	);
	return res.status(200).json({ msg: 'Policy cancelled successfully.' });
};
// @desc   	Adding defaule amend values to false
// @route   POST /api/policies/add-inital-amend-values
// @access  ADMIN
const setInitalAmendValues = async (req, res) => {
	await Policy.updateMany({}, [
		{
			$set: {
				'amend.departureDate': false,
				'amend.returnDate': false,
			},
		},
	]);
	return res.status(200).json({ msg: 'Policy cancelled successfully.' });
};

// Script to fix report. Can be removed
const premiumFix = async (req, res) => {};

module.exports = {
	getPolicyProducts,
	createPolicy,
	getPolicies,
	getPolicyCoi,
	getPolicyInvoice,
	getPolicyReceipt,
	verifyPolicyCoi,
	updatePolicy,
	emailPolicy,
	policyTicket,
	cancelPolicy,
	getAllPolicyProducts,
	getFilteredPolicies,
	updatePolicyStatus,
	setInitalAmendValues,
	premiumFix,
};
