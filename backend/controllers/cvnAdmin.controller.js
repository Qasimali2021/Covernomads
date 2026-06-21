const { getCollection } = require('../db');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { formatIds, roundToTwoDecimals } = require('../utils');
const momentTz = require('moment-timezone');
const moment = require('moment');
const { ObjectId } = require('mongodb');
const Wholeseller = getCollection('wholesellers');
const WholesellerAdmin = getCollection('wholesellerAdmins');
const CvnAdmin = getCollection('cvnAdmins');
const Policy = getCollection('policies');
const XLSX = require('xlsx');

// @desc    Logs in a CVN admin
// @route   POST /api/cvn-admins/log-in
// @access  PUBLIC
const logInCvnAdmin = async (req, res) => {
	const { username, password } = req.body;

	const cvnAdmin = await CvnAdmin.findOne({ username });

	//no cvnAdmin found
	if (!cvnAdmin)
		return res
			.status(400)
			.send({ msg: 'No cvn admin found with this username.' });

	//cvnAdmin in active
	if (!cvnAdmin.isActive)
		return res.status(400).send({
			msg: 'Your account has been de-activated. Please contact your admin.',
		});

	//incorrect password
	const isMatch = await bcrypt.compare(password, cvnAdmin.password);
	if (!isMatch) return res.status(400).send({ msg: 'Incorrect password.' });

	//all good;
	const constructedUser = {
		cvnAdminId: cvnAdmin._id,
		firstName: cvnAdmin.firstName,
		lastName: cvnAdmin.lastName,
		username: cvnAdmin.username,
		email: cvnAdmin.email,
	};

	const accessToken = jwt.sign(constructedUser, process.env.JWT_SECRET, {
		expiresIn: '24h',
	});

	return res.status(200).json({
		accessToken: accessToken,
		cvnAdmin: constructedUser,
	});
};

const getCurrentCVNAdmin = async (req, res) => {
	const [admin] = await CvnAdmin.aggregate([
		{ $match: { _id: new ObjectId(req.cvnAdmin.cvnAdminId) } },
		{
			$lookup: {
				from: 'cvnAdmins',
				localField: 'cvnAdmin',
				foreignField: '_id',
				as: 'cvnAdmin',
			},
		},
		{ $addFields: { cvnAdmin: { $arrayElemAt: ['$cvnAdmin', 0] } } },
		{ $unset: ['password'] },
		{ $limit: 1 },
	]).toArray();
	if (!admin) return res.status(404).json({ msg: 'User not found.' });

	return res.status(200).json({
		cvnAdmin: formatIds(admin, 'cvnAdmin'),
		// user: req.wholesellerAdmin,
	});
};

// @desc    Updates the Admin profile
// @route   POST /api/cvn-admins/update-profile
// @access  ADMIN
const updateProfile = async (req, res) => {
	const { firstName, lastName, email } = req.body;

	const foundAdmin = await CvnAdmin.findOne({
		_id: new ObjectId(req.cvnAdmin.cvnAdminId),
	});
	if (!foundAdmin) return res.status(404).json({ msg: 'User not found.' });

	const foundAdminWithSameEmail = await CvnAdmin.findOne({
		email: email,
		_id: { $ne: foundAdmin._id },
	});
	if (foundAdminWithSameEmail)
		return res.status(409).json({ msg: 'Email already exists.' });

	await CvnAdmin.updateOne(
		{ _id: foundAdmin._id },
		{ $set: { firstName, lastName, email } }
	);
	return res.status(200).send({ msg: 'Profile updated.' });
};

// @desc    Get All Wholesalers
// @route   GET /api/cvn-admins/wholesellers
// @access  ADMIN
const getAllWholeSellers = async (req, res) => {
	const wholeSalerAdmins = await WholesellerAdmin.find({})
		.sort({ name: 1 })
		.toArray();
	const wholesellers = await Wholeseller.find({}).sort({ name: 1 }).toArray();
	return res.status(200).json({ wholeSalerAdmins, wholesellers });
};

// @desc    Generate Sales Statment
// @route   GET /api/cvn-admins/sales-statement
// @access  ADMIN
const salesStatement = async (req, res) => {
	const {
		startDate,
		endDate,
		timezone,
		agencyId,
		wholesellerId,
		adminReportTwo,
	} = req.query;
	const partners = req.query.partners === 'true';
	const dateRange = {
		start: momentTz.tz(startDate, timezone).startOf('day').toDate(),
		end: momentTz.tz(endDate, timezone).endOf('day').toDate(),
	};

	var query;
	if (partners) {
		query = [
			{
				$match: {
					partner: { $exists: true },
					createdAt: {
						$gte: dateRange.start,
						$lte: dateRange.end,
					},
				},
			},
			{
				$lookup: {
					from: 'partners', // Assuming the collection name for agencies is 'agencies'
					localField: 'partner', // Field in policies collection that links to agencies
					foreignField: '_id', // Field in agencies collection (usually _id)
					as: 'partnerDetails',
				},
			},
			{
				$unwind: '$partnerDetails',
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
	} else {
		query = [
			{
				$match: {
					...(agencyId ? { agency: new ObjectId(agencyId) } : {}), // Conditionally add agency filter
					createdAt: {
						$gte: dateRange.start,
						$lte: dateRange.end,
					},
				},
			},
			{
				$lookup: {
					from: 'agencies', // Assuming the collection name for agencies is 'agencies'
					localField: 'agency', // Field in policies collection that links to agencies
					foreignField: '_id', // Field in agencies collection (usually _id)
					as: 'agencyDetails',
				},
			},
			{
				$unwind: '$agencyDetails',
			},
			...(agencyId
				? []
				: [
						{
							$lookup: {
								from: 'agencies', // Assuming the collection name for agencies is 'agencies'
								localField: 'agency', // Field in policies collection that links to agencies
								foreignField: '_id', // Field in agencies collection (usually _id)
								as: 'agencyDetails',
							},
						},
						{
							$unwind: '$agencyDetails',
						},
						...(wholesellerId
							? [
									{
										$match: {
											'agencyDetails.wholeseller': new ObjectId(wholesellerId),
										},
									},
							  ]
							: []),
				  ]),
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
	}

	const foundPolicies = await Policy.aggregate(query).toArray();

	const policiesToWrite = foundPolicies.length == 0 ? [null] : foundPolicies;
	let dataToWrite;
	if (!adminReportTwo) {
		dataToWrite = policiesToWrite.map((policy) => {
			const passengers = policy?.passengers;
			const namesString = passengers
				?.map((pax) => `${pax.firstName} ${pax.lastName}`) // Extract and format the names
				.join(', '); // Join them with commas
			return {
				Channel: policy && 'B2B',
				'Agency Name': partners ? 'MMT' : policy && policy.agencyDetails.name,
				'Booked By': partners
					? 'Make My Trip'
					: policy &&
					  `${policy?.createdBy?.firstName} ${policy?.createdBy?.lastName}`,
				'Booking Date':
					policy && moment(policy?.createdAt).format('DD-MM-YYYY'),
				'Certificate No.': policy && policy?.number,
				'Plan Type': policy && `Travel Insurance ${policy?.productName}`,
				Passengers: `${namesString}`,
				'Number of Insureds': passengers?.length,
				Gender: policy && policy?.policyHolder?.gender,
				'Date of Birth':
					policy && moment(policy?.policyHolder?.dob).format('DD-MM-YYYY'),
				'Pax Type': partners
					? 'Standard'
					: policy && policy?.policyHolder?.type,
				Nationality: policy && policy?.policyHolder?.nationality,
				'Passport No': policy && policy?.policyHolder?.passportNumber,
				'Destination Country': policy && policy?.to,
				'Departure Date':
					policy && moment(policy?.departureDate)?.format('DD-MM-YYYY'),
				'Return Date': policy
					? policy?.returnDate
						? moment(policy?.returnDate).format('DD-MM-YYYY')
						: 'N/A'
					: '',
				'Travel Days': policy
					? policy?.returnTrip
						? moment(policy?.returnDate).diff(
								moment(policy?.departureDate),
								'days'
						  ) + 1
						: 1
					: '',
				'Pax No': policy && policy?.passengers?.length,
				'Policy Type': policy && policy?.product?.type,
				Currency: policy && 'AED',
				'Gross Premium':
					policy && roundToTwoDecimals(policy?.totalPremium?.AED, 2),
				'Base Premium':
					policy && roundToTwoDecimals(policy?.premiumExclVat?.AED, 2),
				'VAT Amount': policy && roundToTwoDecimals(policy?.vat?.AED, 2),
				'Marketing fee': partners
					? roundToTwoDecimals(0.7 * policy?.premiumExclVat?.AED, 2)
					: policy && roundToTwoDecimals(policy?.breakdown?.agency?.value, 2),
				'NET Premium': partners
					? policy?.premiumExclVat?.AED - 0.7 * policy?.premiumExclVat?.AED
					: policy && roundToTwoDecimals(policy?.netPremium?.AED, 2),
				PSP: roundToTwoDecimals(policy?.breakdown?.psp?.value, 2),
				Wholesaler: roundToTwoDecimals(
					policy?.breakdown?.wholeseller?.value,
					2
				),
				CVN: partners
					? 'N/A'
					: roundToTwoDecimals(policy?.breakdown?.cvn?.value, 2),
				Status: policy && policy?.status,
				'LPO/Remarks': policy && policy?.remarks ? policy.remarks : 'N/A',
			};
		});
	} else {
		dataToWrite = policiesToWrite.map((policy) => {
			const passengers = policy?.passengers;
			const namesString = passengers
				?.map((pax) => `${pax.firstName} ${pax.lastName}`) // Extract and format the names
				.join(', '); // Join them with commas
			return {
				Channel: policy && 'B2B',
				'Agency Name': partners ? 'MMT' : policy && policy.agencyDetails.name,
				'Booked By': partners
					? 'Make My Trip'
					: policy &&
					  `${policy?.createdBy?.firstName} ${policy?.createdBy?.lastName}`,
				'Booking Date':
					policy && moment(policy?.createdAt).format('DD-MM-YYYY'),
				'Certificate No.': policy && policy?.number,
				'Plan Type': policy && `Travel Insurance ${policy?.productName}`,
				Passengers: `${namesString}`,
				'Number of Insureds': passengers?.length,
				Gender: policy && policy?.policyHolder?.gender,
				'Date of Birth':
					policy && moment(policy?.policyHolder?.dob).format('DD-MM-YYYY'),
				'Pax Type': partners
					? 'Standard'
					: policy && policy?.policyHolder?.type,
				Nationality: policy && policy?.policyHolder?.nationality,
				'Passport No': policy && policy?.policyHolder?.passportNumber,
				'Destination Country': policy && policy?.to,
				'Departure Date':
					policy && moment(policy?.departureDate)?.format('DD-MM-YYYY'),
				'Return Date': policy
					? policy?.returnDate
						? moment(policy?.returnDate).format('DD-MM-YYYY')
						: 'N/A'
					: '',
				'Travel Days': policy
					? policy?.returnTrip
						? moment(policy?.returnDate).diff(
								moment(policy?.departureDate),
								'days'
						  ) + 1
						: 1
					: '',
				'Pax No': policy && policy?.passengers?.length,
				'Policy Type': policy && policy?.product?.type,
				Currency: policy && 'AED',
				'Gross Premium':
					policy && roundToTwoDecimals(policy?.totalPremium?.AED, 2),
				'Base Premium':
					policy && roundToTwoDecimals(policy?.premiumExclVat?.AED, 2),
				'VAT Amount': policy && roundToTwoDecimals(policy?.vat?.AED, 2),
				'Agency Fee': policy && `${policy?.breakdown?.agency?.percentage}%`,
				'Marketing fee': partners
					? roundToTwoDecimals(0.7 * policy?.premiumExclVat?.AED, 2)
					: policy && roundToTwoDecimals(policy?.breakdown?.agency?.value, 2),
				'Wholesaler Fee':
					policy && `${policy?.breakdown?.wholeseller?.percentage}%`,
				Wholesaler: roundToTwoDecimals(
					policy?.breakdown?.wholeseller?.value,
					2
				),
				'Net Payable': partners
					? policy?.premiumExclVat?.AED - 0.7 * policy?.premiumExclVat?.AED
					: policy && roundToTwoDecimals(policy?.netPremium?.AED, 2),
				Status: policy && policy?.status,
				'LPO/Remarks': policy && policy?.remarks ? policy.remarks : 'N/A',
				'SOA Month': 0,
				'Payment Status': 'N/A',
				'Payment Details': 'N/A',
			};
		});
	}
	const worksheet = XLSX.utils.json_to_sheet(dataToWrite);
	const workbook = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(workbook, worksheet, `Sales Sheet`);
	const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
	res.setHeader(
		'Content-Disposition',
		'attachment; filename="sales-statement.xlsx"'
	);
	res.setHeader(
		'Content-Type',
		'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
	);
	return res.send(buffer);
};

module.exports = {
	logInCvnAdmin,
	getCurrentCVNAdmin,
	updateProfile,
	getAllWholeSellers,
	salesStatement,
};
