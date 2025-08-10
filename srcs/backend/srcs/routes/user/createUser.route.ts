import { User } from "../../classes/User.js"
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { createUserSchema, createUserSchemaBodyType } from "../../schemas/createUser.schema.js"
import { UserSQL } from "../../classes/SQL/UserSQL.js"
import bcrypt from "bcrypt"

export default async function createUser(fastify: FastifyInstance) {
	fastify.route({
		url: '/createUser/',
		method: 'POST',
		handler: createUserHandler,
		schema: { body: createUserSchema }
	})
}

async function createUserHandler(request: FastifyRequest<{ Body: createUserSchemaBodyType }>, reply: FastifyReply) {
	const body = request.body

	try {
		// password hash
		const saltRounds = 10;
		const hash = await bcrypt.hash(body.password, saltRounds)
		// user instance
		const user = new User(
			body.userId,
			body.picture,
			body.username,
			body.email,
			hash,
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
		const dbInstance = UserSQL.getUserInstance();
		await dbInstance.addNewUser(user)
		return reply.code(200).send(user.toJson())
	} catch (err) {
		console.error("Error in createUserHandler:", err)
		return reply.code(500).send({ error: err })
	}
}
