type userIdAndStatusSchemaParamsType = {
	userId: string,
	status: string
}

const userIdAndStatusSchemaParams = {
	userId: { type: 'string', minLength: 1 },
	status: { type: 'string', minLength: 1 }
}

const userIdAndStatusSchema = {
	$id: 'userIdAndStatusSchema',
	type: 'object',
	required: ['userId', 'status'],
	properties: userIdAndStatusSchemaParams
}

export { userIdAndStatusSchema, userIdAndStatusSchemaParamsType }
