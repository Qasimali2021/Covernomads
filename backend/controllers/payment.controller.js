const { ObjectId } = require('mongodb');
const { getCollection } = require('../db');

const Wholesellers = getCollection('wholesellers');
const Agency = getCollection('agencies');
const Payment = getCollection('payments');

// @desc    Generates a checkout url for balance clearnce
// @route   POST /api/payments/balance/clearance
// @access  WHOLESELLER, USER
const createBalanceClearanceCheckoutUrl = async (req, res) => {
	const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

	const { user, wholesellerAdmin } = req;
	const { successUrl, cancelUrl } = req.body;

	const foundAgency = await Agency.findOne({
		_id: new ObjectId(user?.agency?.agencyId),
	});
	const foundWholeseller = await Wholesellers.findOne({
		_id: new ObjectId(wholesellerAdmin?.wholesellerId),
	});

	const amount = user ? foundAgency.balance : foundWholeseller.balance;
	const session = await stripe.checkout.sessions.create({
		mode: 'payment',
		customer_email: user?.email || wholesellerAdmin?.email,
		line_items: [
			{
				price_data: {
					currency: 'aed',
					product_data: {
						name: 'Settling Balance',
					},
					unit_amount: parseInt(amount) * 100,
				},
				quantity: 1,
			},
		],
		metadata: {
			type: 'BALANCE',
			entity: user ? 'AGENCY' : 'WHOLESELLER',
			...(user && {
				userId: req?.user?.userId,
				agencyId: req?.user?.agency?.agencyId,
			}),
			...(wholesellerAdmin && {
				wholesellerAdminId: req?.wholesellerAdmin?.wholesellerAdminId,
				wholesellerId: req?.wholesellerAdmin?.wholesellerId,
			}),
		},
		success_url: successUrl,
		cancel_url: cancelUrl,
	});

	return res.status(201).json({ session });
};

// @desc    Get all payments
// @route   GET /api/getallpayments
// @access  wholesaller & User
const getAllPayments = async (req, res) =>{
	if(!req.user &&!req.wholesellerAdmin) return res.status(401).json({ message: 'Unauthorized' });
	const payments = await Payment.find({});
    return res.json(payments);
}

// @desc    A webhook listener for stripe events
// @route   POST /api/payments/stripe-webhook
// @access  PUBLIC
const stripeWebhook = async (req, res) => {
	let event;
	const sig = req.headers['stripe-signature'];
	const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
	const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
	try {
		event = stripe.webhooks.constructEvent(req.rawBody, sig, endpointSecret);
	} catch (err) {
		console.log(err);
		return res.status(400).send(`Webhook Error: ${err.message}`);
	}
	console.log(`Event type ${event.type}`, event?.data?.object);
	switch (event.type) {
		case 'checkout.session.completed': {
			const checkoutSession = event.data.object;
			const { id, metadata, amount_total } = checkoutSession;
			const amount = amount_total / 100;
			const {
				type,
				entity,
				agencyId,
				wholesellerId,
				userId,
				wholesellerAdminId,
			} = metadata;

			const foundAgency = await Agency.findOne({
				_id: new ObjectId(agencyId),
			});
			const foundWholeseller = await Wholesellers.findOne({
				_id: new ObjectId(wholesellerId),
			});
			const prevBalance =
				entity == 'AGENCY' ? foundAgency.balance : foundWholeseller.balance;
			const newBalance = Math.floor(
				entity == 'AGENCY'
					? foundAgency.balance - amount
					: foundWholeseller.balance - amount
			);

			if (entity == 'AGENCY')
				await Agency.updateOne(
					{ _id: foundAgency._id },
					{
						$set: {
							balance: newBalance,
						},
					}
				);
			else
				await Wholesellers.updateOne(
					{ _id: foundWholeseller._id },
					{
						$set: {
							balance: newBalance,
						},
					}
				);
			await Payment.insertOne({
				...(entity == 'AGENCY'
					? { agency: new ObjectId(agencyId) }
					: { wholeseller: new ObjectId(wholesellerId) }),
				type: 'BALANCE',
				channel: 'STRIPE',
				amount: amount,
				remarks: `From Stripe - Checkout ID: ${id}`,
				createdAt: new Date(),
				metadata: {
					prevBalance,
					newBalance,
				},
			});
			console.log('Checkout session completed executed.');
			break;
		}
		default:
			console.log(`Unhandled event type ${event.type}`);
	}
	return res.sendStatus(200);
};

module.exports = {
	createBalanceClearanceCheckoutUrl,
	stripeWebhook,
	getAllPayments,
};
