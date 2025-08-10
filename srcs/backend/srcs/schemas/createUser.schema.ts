type createUserSchemaBodyType = {
	userId: string,
	picture: string,
	username: string,
	email: string,
	password: string,
	status: number,
	lastLogin: string,
	hasDoubleAuth: boolean,
}

const createUserSchemaBody = {
	userId: { type: 'string', minLength: 1 },
	picture: { type: 'string', minLength: 1 },
	username: { type: 'string', minLength: 1 },
	email: { type: 'string', minLength: 1 },
	password: { type: 'string', minLength: 1 },
	status: { type: 'number', minimum: 0, maximum: 4 },
	lastLogin: { type: 'string', minLength: 1 },
	hasDoubleAuth: { type: 'boolean' }
}

const createUserSchema = {
	$id: 'createUserSchema',
	type: 'object',
	required: ['userId', 'username', 'email', 'password', 'status', 'lastLogin', 'hasDoubleAuth'],
	properties: createUserSchemaBody
};

export { createUserSchema, createUserSchemaBodyType }
