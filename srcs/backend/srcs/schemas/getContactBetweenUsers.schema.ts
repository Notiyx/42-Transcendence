type getContactBetweenUsersSchemaParamsType = {
	user1Id: string,
	user2Id: string,
}

const getContactBetweenUsersSchemaParams = {
	user1Id: { type: 'string', minLength: 1 },
	user2Id: { type: 'string', minLength: 1 },
}

const getContactBetweenUsersSchema = {
	$id: 'getContactBetweenUsersSchema',
	type: 'object',
	required: ['user1Id', 'user2Id'],
	properties: getContactBetweenUsersSchemaParams
};

export { getContactBetweenUsersSchema, getContactBetweenUsersSchemaParamsType }
