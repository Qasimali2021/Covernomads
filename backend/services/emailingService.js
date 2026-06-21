const nodemailer = require('nodemailer');

const mailTransport = nodemailer.createTransport({
	service: 'Outlook365',
	auth: {
		user: process.env.EMAIL_USER,
		pass: process.env.EMAIL_PASS,
	},
});

const sendEmail = async ({ to, cc, subject, text, html, attachments }) => {
	try {
		await mailTransport.sendMail({
			to,
			from: process.env.EMAIL_USER,
			...(cc && { cc }),
			...(subject && { subject }),
			...(text && { text }),
			...(html && { html }),
			...(attachments && { attachments }),
		});
		return { emailSent: true, error: null };
	} catch (e) {
		console.error('NODEMAILER ERROR:\n', e);
		return { emailSent: false, error: e };
	}
};

module.exports = { sendEmail };
