type fromToFriendRequestSchemaParamsType = {
	fromId: string,
	toId: string
}

const fromToFriendRequestSchemaParams = {
	fromId: { type: 'string', minLength: 1 },
	toId: { type: 'string', minLength: 1 },
}

const fromToFriendRequestSchema = {
	$id: 'fromToFriendRequestSchema',
	type: 'object',
	required: ['fromId', 'toId'],
	properties: fromToFriendRequestSchemaParams
};

export { fromToFriendRequestSchema, fromToFriendRequestSchemaParamsType }
