import { User } from "../../classes/User.js"
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { updateUserSchema, updateUserSchemaBodyType } from "../../schemas/updateUser.schema.js"
import { UserSQL } from "../../classes/SQL/UserSQL.js"

export default async function updateUser(fastify: FastifyInstance) {
	fastify.route({
		url: '/updateUser/',
		method: 'POST',
		handler: updateUserHandler,
		schema: { body: updateUserSchema }
	})
}

async function updateUserHandler(request: FastifyRequest<{ Body: updateUserSchemaBodyType }>, reply: FastifyReply) {
	const body = request.body

	try {
		const dbInstance = UserSQL.getUserInstance();
		const userExists = dbInstance.getUserById(body.userId);
		if (!userExists) {
			return reply.code(404).send({ message: 'User not found' });
		}
		const user = new User(
			body.userId,
			body.picture,
			body.username,
			body.email,
			"",
			[],
			[],
			[],
			body.status,
			body.lastLogin,
			body.hasDoubleAuth,
			"",
			"" // twoFactorQRCode will be set later if needed
		)
		// database
		await dbInstance.updateUser(user)
		return reply.code(200).send(user.toJson())
	} catch (err) {
		console.error("Error in updateUserHandler:", err)
		return reply.code(500).send({ error: err })
	}
}
