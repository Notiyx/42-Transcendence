import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { FriendRequestSQL } from "../../classes/SQL/FriendRequestSQL.js"
import { onlyUserIdSchema, onlyUserIdSchemaParamsType } from "../../schemas/onlyUserId.schema.js"

export default async function getFriendRequests(fastify: FastifyInstance) {

	fastify.route({
		url: '/getFriendRequests/:userId',
		method: 'GET',
		handler: getFriendRequestsHandler,
		schema: {
			params: onlyUserIdSchema
		},
	})
}

async function getFriendRequestsHandler(request: FastifyRequest<{ Params: onlyUserIdSchemaParamsType }>, reply: FastifyReply) {
	const userId: string = request.params.userId
	if (!userId)
		return reply.code(404).send({ error: 'Bad Request' })

	try {
		const dbInstance = FriendRequestSQL.getFriendRequestInstance();
		const friendRequest = dbInstance.getFriendRequestsByUserId(userId);
		reply.send(friendRequest)
	} catch (err) {
		console.error("Error in getFriendRequests:", err)
		return reply.code(500).send({ error: err })
	}
}
