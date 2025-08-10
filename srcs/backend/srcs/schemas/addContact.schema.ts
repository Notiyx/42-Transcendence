import { Message } from "../classes/Message";

type addContactSchemaBodyType = {
	userId: string,
	friendId: string,
	status: string,
	chatList: Array<Message>,
}

const addContactSchemaBody = {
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

const addContactSchema = {
	$id: 'addContactSchema',
	type: 'object',
	required: ['userId', 'friendId', 'status', 'chatList'],
	properties: addContactSchemaBody
};

export { addContactSchema, addContactSchemaBodyType }
