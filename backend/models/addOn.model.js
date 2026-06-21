const addOnSchema = {
	$jsonSchema: {
		bsonType: 'object',
		title: 'Add on document validation',
		required: ['insurer', 'code', 'label'],
		properties: {
			_id: {
				bsonType: 'objectId',
			},
			insurer: {
				bsonType: 'objectId',
			},
			code: {
				bsonType: 'string',
			},
			label: {
				bsonType: 'string',
			},
			multiplier: {
				bsonType: 'number',
			},
		},
		additionalProperties: false,
	},
};

module.exports = addOnSchema;
