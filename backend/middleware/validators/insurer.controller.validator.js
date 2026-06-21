const { body } = require('express-validator');

exports.validate = (method) => {
	switch (method) {
		case 'createInsurer': {
			return [
				body('name')
					.notEmpty()
					.withMessage('name is required.')
					.isString()
					.withMessage('name should be a string.')
					.isLength({ min: 1, max: 1024 })
					.withMessage('name length should be between 1 and 1024 characters.'),
			];
		}
	}
};
