const { body } = require('express-validator');

exports.validate = (method) => {
	switch (method) {
		case 'createBalanceClearanceCheckoutUrl': {
			return [
				body('successUrl')
					.isURL()
					.withMessage('successUrl must be a valid URL.'),
				body('cancelUrl').isURL().withMessage('cancelUrl must be a valid URL.'),
			];
		}
	
	}
};
