type updateUserSchemaBodyType = {
	userId: string,
	picture: string,
	username: string,
	email: string,
	password: string,
	status: number,
	lastLogin: string,
	hasDoubleAuth: boolean,
}

const updateUserSchemaBody = {
	userId: { type: 'string', minLength: 1 },
	picture: { type: 'string', minLength: 1 },
	username: { type: 'string', minLength: 1 },
	email: { type: 'string', minLength: 1 },
	password: { type: 'string', minLength: 1 },
	status: { type: 'number', minimum: 0, maximum: 4 },
	lastLogin: { type: 'string', minLength: 1 },
	hasDoubleAuth: { type: 'boolean' }
}

const updateUserSchema = {
	$id: 'updateUserSchema',
	type: 'object',
	required: ['userId', 'username', 'email', 'password', 'status', 'lastLogin', 'hasDoubleAuth'],
	properties: updateUserSchemaBody
};

export { updateUserSchema, updateUserSchemaBodyType }
