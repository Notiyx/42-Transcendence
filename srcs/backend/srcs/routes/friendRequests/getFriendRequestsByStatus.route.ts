import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { E_FriendRequestStatus } from "../../classes/FriendRequest.js"
import { FriendRequestSQL } from "../../classes/SQL/FriendRequestSQL.js"
import { userIdAndStatusSchema, userIdAndStatusSchemaParamsType } from "../../schemas/userIdAndStatus.schema.js"

export default async function getFriendRequestsByStatus(fastify: FastifyInstance) {

	fastify.route({
		url: '/getFriendRequestsByStatus/:userId/:status',
		method: 'GET',
		handler: getFriendRequestsByStatusHandler,
		schema: {
			params: userIdAndStatusSchema
		},
	})
}

async function getFriendRequestsByStatusHandler(request: FastifyRequest<{ Params: userIdAndStatusSchemaParamsType }>, reply: FastifyReply) {
	const userId: string = request.params.userId
	const status: string = request.params.status

	if (!Object.values(E_FriendRequestStatus).includes(status as E_FriendRequestStatus))
		return reply.status(400).send({ error: "Invalid status" })

	try {
		const dbInstance = FriendRequestSQL.getFriendRequestInstance();
		const friendRequest = dbInstance.getFriendRequestsByUserIdAndStatus(userId, status as E_FriendRequestStatus);
		reply.send(friendRequest)
	} catch (err) {
		console.error("Error in getFriendRequestsByStatus:", err)
		return reply.code(500).send({ error: err })
	}
}