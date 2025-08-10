import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { ContactSQL } from "../../classes/SQL/ContactSQL.js"
import { getContactBetweenUsersSchema, getContactBetweenUsersSchemaParamsType } from "../../schemas/getContactBetweenUsers.schema.js"

export default async function getContactBetweenUsers(fastify: FastifyInstance) {
	fastify.route({
		url: '/getContactBetweenUsers/:user1Id/:user2Id',
		method: 'GET',
		handler: getContactBetweenUsersHandler,
		schema: {
			params: getContactBetweenUsersSchema
		}
	})
}

async function getContactBetweenUsersHandler(request: FastifyRequest<{ Params: getContactBetweenUsersSchemaParamsType }>, reply: FastifyReply) {
	const user1Id: string = request.params.user1Id
	const user2Id: string = request.params.user2Id

	try {
		const dbInstance = ContactSQL.getContactInstance();
		const contact = dbInstance.getContactUserByFriendId(user1Id, user2Id);
		return reply.send(contact)
	} catch (err) {
		console.error("Error in getContacts:", err)
		return reply.code(500).send({ error: err })
	}
}
