type updatePasswordSchemaBodyType = {
	userId: string,
	old_password: string,
	new_password: string,
}

const updatePasswordSchemaBody = {
	userId: { type: 'string', minLength: 1 },
	old_password: { type: 'string', minLength: 1 },
	new_password: { type: 'string', minLength: 1 },
}

const updatePasswordSchema = {
	$id: 'updateUserSchema',
	type: 'object',
	required: ['old_password', 'new_password'],
	properties: updatePasswordSchemaBody
};

export { updatePasswordSchema, updatePasswordSchemaBodyType }
