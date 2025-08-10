import { Contact, E_ContactStatus } from "../../classes/Contact.js"
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { addContactSchema, addContactSchemaBodyType } from "../../schemas/addContact.schema.js"
import { ContactSQL } from "../../classes/SQL/ContactSQL.js"
import { E_UserStatus } from "../../classes/User.js"

export default async function addContact(fastify: FastifyInstance) {
	fastify.route({
		url: '/addContact/',
		method: 'POST',
		handler: addContactHandler,
		schema: { body: addContactSchema }
	})
}

async function addContactHandler(request: FastifyRequest<{ Body: addContactSchemaBodyType }>, reply: FastifyReply) {
	const body = request.body

	try {
		// user instance
		const contact = new Contact(
			body.userId,
			body.friendId,
			body.status as E_ContactStatus,
			E_UserStatus.DISCONNECTED,
			body.chatList,
		)
		// database
		const dbInstance = ContactSQL.getContactInstance();
		await dbInstance.addContact(contact)
		return reply.code(200).send(contact)
	} catch (err) {
		console.error("Error in addContactHandler:", err)
		return reply.code(500).send({ error: err })
	}
}
