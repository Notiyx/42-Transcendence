import { Contact, E_ContactStatus } from "../../classes/Contact.js"
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { updateContactSchema, updateContactSchemaBodyType } from "../../schemas/updateContact.schema.js"
import { ContactSQL } from "../../classes/SQL/ContactSQL.js"
import { E_UserStatus } from "../../classes/User.js"

export default async function updateContact(fastify: FastifyInstance) {
	fastify.route({
		url: '/updateContact/',
		method: 'POST',
		handler: updateContactHandler,
		schema: { body: updateContactSchema }
	})
}

async function updateContactHandler(request: FastifyRequest<{ Body: updateContactSchemaBodyType }>, reply: FastifyReply) {
	const body = request.body

	try {
		const dbInstance = ContactSQL.getContactInstance();
		// user instance
		const contact = new Contact(
			body.userId,
			body.friendId,
			body.status as E_ContactStatus,
			E_UserStatus.DISCONNECTED,
			body.chatList,
		)
		// database
		await dbInstance.updateContact(contact)
		return reply.code(200).send(contact)
	} catch (err) {
		console.error("Error in updateContactHandler:", err)
		return reply.code(500).send({ error: err })
	}
}
