type onlyUserIdSchemaParamsType = {
	userId: string,
}

const onlyUserIdSchemaParams = {
	userId: { type: 'string', minLength: 1 },
}

const onlyUserIdSchema = {
	$id: 'onlyUserIdSchema',
	type: 'object',
	required: ['userId'],
	properties: onlyUserIdSchemaParams
};

export { onlyUserIdSchema, onlyUserIdSchemaParamsType }
