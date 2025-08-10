import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { UserSQL } from "../../classes/SQL/UserSQL.js";


export default async function updateDoubleAuth(fastify: FastifyInstance) {
    fastify.post('/updateDoubleAuth/', async (req: FastifyRequest<{ Body: { username: string, hasDoubleAuth: boolean} }>, reply: FastifyReply) => {
        const { username, hasDoubleAuth } = req.body;

        if (!username || typeof hasDoubleAuth !== 'boolean') {
            return reply.status(400).send({ error: "Invalid request data" });
        }

        try {
            const userSQL = UserSQL.getUserInstance();
            const userId = userSQL.getUserByUsername(username)?.id;
            if (!userId) {
                return reply.status(404).send({ error: "User not found" });
            }
            await userSQL.update2FAStatus(userId, hasDoubleAuth);
            return reply.status(200).send({ message: "Double authentication updated successfully" });
        } catch (err) {
            console.error("Error in updateDoubleAuth:", err);
            return reply.status(500).send({ error: err || "Internal server error" });
        }
    });
}