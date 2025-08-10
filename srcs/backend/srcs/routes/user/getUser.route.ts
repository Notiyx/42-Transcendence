import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify"
import { UserSQL } from "../../classes/SQL/UserSQL.js"
import { onlyUserIdSchema, onlyUserIdSchemaParamsType } from "../../schemas/onlyUserId.schema.js"

export default async function getUser(fastify: FastifyInstance) {
	fastify.route({
		url: '/getUser/:userId',
		method: 'GET',
		handler: getUserHandler,
		schema: {
			params: onlyUserIdSchema
		}
	})

	fastify.route({
		url: '/getUserByUsername/:username',
		method: 'GET',
		handler: getUserByUsernameHandler,
		schema: {
			params: {
				type: 'object',
				required: ['username'],
				properties: {
					username: { type: 'string', minLength: 1 },
				}
			}
		}
	})

	fastify.route({
		url: '/getUserByEmail/:email',
		method: 'GET',
		handler: getUserByEmailHandler,
		schema: {
			params: {
				type: 'object',
				required: ['email'],
				properties: {
					email: { type: 'string', minLength: 1 },
				}
			}
		}
	})
}

async function getUserHandler(request: FastifyRequest<{ Params: onlyUserIdSchemaParamsType }>, reply: FastifyReply) {
	const userId: string = request.params.userId

	const dbInstance = UserSQL.getUserInstance();
	const user = dbInstance.getUserById(userId);

	if (user)
		return reply.type('application/json').send(user)
	return reply.status(404).send({ error: 'User not found' })
}

async function getUserByUsernameHandler(request: FastifyRequest<{ Params: { username: string } }>, reply: FastifyReply) {
	const username: string = request.params.username

	const dbInstance = UserSQL.getUserInstance();
	const user = dbInstance.getUserByUsername(username);

	if (user)
		return reply.type('application/json').send(user)
	return reply.status(404).send({ error: 'User not found' })
}

async function getUserByEmailHandler(request: FastifyRequest<{ Params: { email: string } }>, reply: FastifyReply) {
	const username: string = request.params.email

	const dbInstance = UserSQL.getUserInstance();
	const user = dbInstance.getUserByEmail(username);

	if (user)
		return reply.type('application/json').send(user)
	return reply.status(404).send({ error: 'User not found' })
}
