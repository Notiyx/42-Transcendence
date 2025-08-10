import { Message } from "../classes/Message";

type updateContactSchemaBodyType = {
	userId: string,
	friendId: string,
	status: string,
	chatList: Array<Message>,
}

const updateContactSchemaBody = {
	userId: { type: 'string', minLength: 1 },
	friendId: { type: 'string', minLength: 1 },
	status: { type: 'string', minLength: 1 },
	chatList: {
		type: 'array',
		items: {
			type: 'object'
		}
	}
}

const updateContactSchema = {
	$id: 'updateContactSchema',
	type: 'object',
	required: ['userId', 'friendId', 'status', 'chatList'],
	properties: updateContactSchemaBody
};

export { updateContactSchema, updateContactSchemaBodyType }
