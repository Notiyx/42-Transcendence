import bcrypt from "bcrypt"
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { updatePasswordSchema, updatePasswordSchemaBodyType } from "../../schemas/updatePassword.schema.js"
import { UserSQL } from "../../classes/SQL/UserSQL.js"

export default async function updatePassword(fastify: FastifyInstance) {
	fastify.route({
		url: '/updatePassword/',
		method: 'POST',
		handler: updatePasswordHandler,
		schema: { body: updatePasswordSchema }
	})
}

async function updatePasswordHandler(request: FastifyRequest<{ Body: updatePasswordSchemaBodyType }>, reply: FastifyReply) {
	const body = request.body

	try {
		const dbInstance = UserSQL.getUserInstance();
		const user = dbInstance.getUserById(body.userId)
		if (user) {
			const result: boolean = await bcrypt.compare(body.old_password, user.password);
			if (result == true) {
				const saltRounds = 10;
				const hash = await bcrypt.hash(body.new_password, saltRounds)
				user.password = hash
				await dbInstance.updateUser(user)
				return reply.code(200).send(user.toJson())
			}
		}
		return reply.code(400).send()
	} catch (err) {
		console.error("Error in updateUserHandler:", err)
		return reply.code(500).send({ error: err })
	}
}
