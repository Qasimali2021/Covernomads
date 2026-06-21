const cvnAdminSchema = {
	$jsonSchema: {
		bsonType: 'object',
		title: 'CVN Admin document validation',
		required: [
			'firstName',
			'lastName',
			'username',
			'email',
			'password',
			'isActive',
			'createdAt',
		],
		properties: {
			_id: {
				bsonType: 'objectId',
			},
			firstName: {
				bsonType: 'string',
			},
			lastName: {
				bsonType: 'string',
			},
			username: {
				bsonType: 'string',
			},
			email: {
				bsonType: 'string',
			},
			password: {
				bsonType: 'string',
			},
			isActive: {
				bsonType: 'bool',
			},
			createdAt: {
				bsonType: 'date',
			},
		},
		additionalProperties: false,
	},
};

module.exports = cvnAdminSchema;
