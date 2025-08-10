import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { E_ContactStatus } from "../../classes/Contact.js"
import { ContactSQL } from "../../classes/SQL/ContactSQL.js"
import { userIdAndStatusSchema, userIdAndStatusSchemaParamsType } from "../../schemas/userIdAndStatus.schema.js"

export default async function getContactsByStatus(fastify: FastifyInstance) {

	fastify.route({
		url: '/getContactsByStatus/:userId/:status',
		method: 'GET',
		handler: getContactsByStatusHandler,
		schema: {
			params: userIdAndStatusSchema
		},
	})
}

async function getContactsByStatusHandler(request: FastifyRequest<{ Params: userIdAndStatusSchemaParamsType }>, reply: FastifyReply) {
	const userId: string = request.params.userId
	const status: string = request.params.status

	if (!Object.values(E_ContactStatus).includes(status as E_ContactStatus))
		return reply.status(400).send({ error: "Invalid status" })

	try {
		const dbInstance = ContactSQL.getContactInstance();
		const friendRequest = dbInstance.getContactByUserIdAndStatus(userId, status as E_ContactStatus);
		reply.send(friendRequest)
	} catch (err) {
		console.error("Error in getFriendRequestsByStatus:", err)
		return reply.code(500).send({ error: err })
	}
}
