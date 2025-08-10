import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { UserSQL } from "../../classes/SQL/UserSQL.js"
import { onlyUserIdSchema, onlyUserIdSchemaParamsType } from "../../schemas/onlyUserId.schema.js"

export default async function deleteUser(fastify: FastifyInstance) {
	fastify.route({
		url: '/deleteUser/:userId',
		method: 'POST',
		handler: deleteUserHandler,
		schema: {
			params: onlyUserIdSchema
		}
	})
}

async function deleteUserHandler(request: FastifyRequest<{ Params: onlyUserIdSchemaParamsType }>, reply: FastifyReply) {
	const userId = request.params.userId

	try {
		const dbInstance = UserSQL.getUserInstance();
		await dbInstance.deleteUser(userId)
		return reply.code(200).send({ message: 'User deleted.' })
	} catch (err) {
		console.error("Error in deleteUserHandler:", err)
		return reply.code(500).send({ error: err })
	}
}
