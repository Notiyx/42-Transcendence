type loginUserSchemaBody = {
	login?: string,
    password?: string,
	token?: string,
}

const loginUserSchemaBody = {
    login: { type: 'string', minLength: 1 },
    password: { type: 'string', minLength: 1 },
	token: { type: 'string', minLength: 1 },
}

const loginUserSchema = {
	$id: 'loginUserSchema',
	type: 'object',
	required: ['login', 'password'],
	properties: loginUserSchemaBody
};

export { loginUserSchema, loginUserSchemaBody };