import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { deleteContactSchema, deleteContactSchemaParamsType } from "../../schemas/deleteContact.schema.js"
import { ContactSQL } from "../../classes/SQL/ContactSQL.js"

export default async function deleteContact(fastify: FastifyInstance) {
	fastify.route({
		url: '/deleteContact/:userId/:friendId',
		method: 'POST',
		handler: deleteContactHandler,
		schema: { params: deleteContactSchema }
	})
}

async function deleteContactHandler(request: FastifyRequest<{ Params: deleteContactSchemaParamsType }>, reply: FastifyReply) {
	const params = request.params
	try {
		// database
		const dbInstance = ContactSQL.getContactInstance();
		await dbInstance.deleteContact(params.userId, params.friendId)
		return reply.code(200).send()
	} catch (err) {
		console.error("Error in addContactHandler:", err)
		return reply.code(500).send({ error: err })
	}
}
