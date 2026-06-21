const express = require('express');
const app = express();
require('dotenv').config();

const insurerRoutes = require('./routes/insurer.routes');
const partnerRoutes = require('./routes/partner.routes');
const agencyRoutes = require('./routes/agency.routes');
const userRoutes = require('./routes/user.routes');
const policyRoutes = require('./routes/policy.routes');
const cvnAdminRoutes = require('./routes/cvnAdmin.routes');
const wholesellerRoutes = require('./routes/wholeseller.routes');
const addOnRoutes = require('./routes/addOn.routes');
const scriptsRoutes = require('./routes/scripts.routes');
const creditHistoryRoutes = require('./routes/creditHistory.routes');
const paymentRoutes = require('./routes/payment.routes');

const { connectToDB } = require('./db');

//-------------MIDDLEWARE----------
app.use(express.urlencoded({ limit: '50mb' }));
app.use(
	express.json({
		limit: '50mb',
		verify: (req, res, buf) => {
			req.rawBody = buf.toString();
		},
	})
);
app.use((req, res, next) => {
	res.header('Access-Control-Allow-Origin', '*');
	res.setHeader(
		'Access-Control-Allow-Methods',
		'GET, POST, OPTIONS, PUT, PATCH, DELETE'
	);
	res.header(
		'Access-Control-Allow-Headers',
		'Origin, X-Requested-With, Content-Type, Accept, Authorization'
	);
	next();
});
//-------------MIDDLEWARE----------

app.use('/api/insurers', insurerRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/agencies', agencyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/cvn-admins', cvnAdminRoutes);
app.use('/api/wholesellers', wholesellerRoutes);
app.use('/api/add-ons', addOnRoutes);
app.use('/api/credit-histories', creditHistoryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/scripts', scriptsRoutes);

//global error handler
app.use((err, req, res, next) => {
	console.error(err);
	res.status(500).json({
		msg: err.message,
		details: err,
	});
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, async () => {
	console.log(`Server started on PORT ${PORT}`);
	await connectToDB();
});

module.exports = { app, server };
