import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { fromToFriendRequestSchema, fromToFriendRequestSchemaParamsType } from "../../schemas/fromToFriendRequest.schema.js"
import { FriendRequestSQL } from "../../classes/SQL/FriendRequestSQL.js"
import { ContactSQL } from "../../classes/SQL/ContactSQL.js"

export default async function addFriendRequest(fastify: FastifyInstance) {
	fastify.route({
		url: '/addFriendRequest/:fromId/:toId',
		method: 'POST',
		handler: addFriendRequestHandler,
		schema: { params: fromToFriendRequestSchema }
	})
}

async function addFriendRequestHandler(request: FastifyRequest<{ Params: fromToFriendRequestSchemaParamsType }>, reply: FastifyReply) {
	const params = request.params

	if (params.fromId === params.toId)
		return reply.code(400).send()

	try {
		const contactInstance = ContactSQL.getContactInstance();
		const existingContact = contactInstance.getContactUserByFriendId(params.fromId, params.toId);
		
		if (existingContact) {
			return reply.code(400).send({ error: "Users are already friends" });
		}

		const dbInstance = FriendRequestSQL.getFriendRequestInstance();
		await dbInstance.addFriendRequest(params.fromId, params.toId)
		return reply.code(200).send()
	} catch (err) {
		console.error("Error in addFriendRequestHandler:", err)
		return reply.code(500).send({ error: err })
	}
}
