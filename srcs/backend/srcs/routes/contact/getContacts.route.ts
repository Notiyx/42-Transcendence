import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { ContactSQL } from "../../classes/SQL/ContactSQL.js"
import { onlyUserIdSchema, onlyUserIdSchemaParamsType } from "../../schemas/onlyUserId.schema.js"
import { A_SQL } from "../../classes/SQL/A_SQL.js"

export default async function getContacts(fastify: FastifyInstance) {
	fastify.route({
		url: '/getContacts/:userId',
		method: 'GET',
		handler: getContactsHandler,
		schema: {
			params: onlyUserIdSchema
		}
	})
}

async function getContactsHandler(request: FastifyRequest<{ Params: onlyUserIdSchemaParamsType }>, reply: FastifyReply) {
	const userId: string = request.params.userId

	try {
		const dbInstance = ContactSQL.getContactInstance();
		const contacts = dbInstance.getAllContactsPlayerId(userId);
		contacts.forEach(contact => {
			const friendID = contact.friendId;
			A_SQL.UsersList.forEach(user => {
				if (user.id === friendID) {
					contact.connected = user.status;
				}
			});
		});
		return reply.send(contacts)
	} catch (err) {
		console.error("Error in getContacts:", err)
		return reply.code(500).send({ error: err })
	}
}
