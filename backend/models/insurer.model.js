const insurerSchema = {
	$jsonSchema: {
		bsonType: 'object',
		title: 'Insurance company document validation',
		required: ['name', 'code'],
		properties: {
			_id: {
				bsonType: 'objectId',
			},
			name: {
				bsonType: 'string',
			},
			code: {
				bsonType: 'string',
			},
		},
		additionalProperties: false,
	},
};

module.exports = insurerSchema;
