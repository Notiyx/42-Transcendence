import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { fromToFriendRequestSchema, fromToFriendRequestSchemaParamsType } from "../../schemas/fromToFriendRequest.schema.js"
import { FriendRequestSQL } from "../../classes/SQL/FriendRequestSQL.js"

export default async function fromToFriendRequest(fastify: FastifyInstance) {
	fastify.route({
		url: '/deleteFriendRequest/:fromId/:toId',
		method: 'POST',
		handler: fromToFriendRequestHandler,
		schema: { params: fromToFriendRequestSchema }
	})
}

async function fromToFriendRequestHandler(request: FastifyRequest<{ Params: fromToFriendRequestSchemaParamsType }>, reply: FastifyReply) {
	const params = request.params

	try {
		// database
		console.log("Deleting friend request from:", params.fromId, "to:", params.toId);
		const dbInstance = FriendRequestSQL.getFriendRequestInstance();
		await dbInstance.deleteFriendRequest(params.fromId, params.toId)
		return reply.code(200).send()
	} catch (err) {
		console.error("Error in deleteFriendRequestHandler:", err)
		return reply.code(500).send({ error: err })
	}
}
