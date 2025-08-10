import { FastifyReply, FastifyRequest } from "fastify";
import { FastifyInstance } from "fastify";
import speakeasy from "speakeasy";
import { UserSQL } from "../../classes/SQL/UserSQL.js";

export default async function doubleFAUserVerify(fastify: FastifyInstance) {
    fastify.post('/2faVerify', async (req: FastifyRequest<{ Body: { login: string; code: string }; }>, reply: FastifyReply) => {
        const login = req.body.login;
        const code = req.body.code;
        const isValidUser = UserSQL.getUserInstance().getUserByEmailOrUsername(login);
        if (!isValidUser) {
            return reply.status(401).send({ error: 'Invalid user' });
        }
        const isValid = speakeasy.totp.verify({
            secret: isValidUser.twoFactorAuthSecret || '',
            encoding: 'base32',
            token: code,
            window: 1
        });
        if (!isValid) {
            return reply.status(401).send({ error: 'Invalid token' });
        }
        return reply.send({ success: true, message: '2FA verification successful', token: reply.server.jwt.sign({ login, timestamp: Date.now() }) });
    });
}