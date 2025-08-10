type deleteContactSchemaParamsType = {
	userId: string,
	friendId: string,
}

const deleteContactSchemaParams = {
	userId: { type: 'string', minLength: 1 },
	friendId: { type: 'string', minLength: 1 },
}

const deleteContactSchema = {
	$id: 'deleteContactSchema',
	type: 'object',
	required: ['userId', 'friendId'],
	properties: deleteContactSchemaParams
};

export { deleteContactSchema, deleteContactSchemaParamsType }
