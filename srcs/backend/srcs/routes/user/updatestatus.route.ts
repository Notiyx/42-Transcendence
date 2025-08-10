import { UserSQL } from "../../classes/SQL/UserSQL.js";
import { E_UserStatus } from "../../classes/User.js";
import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";


export default async function updateStatus(fastify: FastifyInstance

) {
	fastify.route({
		url: '/updateStatus/',
		method: 'POST',
		handler: updateStatusHandler,
		schema: { body: {
            type: 'object',
            properties: {
                userId: { type: 'string' },
                status: { type: 'string' } 
            },
            required: ['userId', 'status']
        } }
	})
}

async function updateStatusHandler(request: FastifyRequest<{ Body: { userId: string, status: E_UserStatus } }>, reply: FastifyReply) {
    const body = request.body;

    try {
        const dbInstance = UserSQL.getUserInstance();
        await dbInstance.updateStatus(body.userId, body.status);
        return reply.code(200).send({ message: "Status updated successfully" });
    } catch (err) {
        console.error("Error in updateStatusHandler:", err);
        return reply.code(500).send({ error: err });
    }
}