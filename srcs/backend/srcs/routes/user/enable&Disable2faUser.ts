import { FastifyInstance } from "fastify";
import { FastifyReply } from "fastify/types/reply";
import { FastifyRequest } from "fastify/types/request";
import { UserSQL } from "../../classes/SQL/UserSQL.js";
import speakeasy from "speakeasy";
import qrcode from "qrcode";

export default async function setup2faRoutes(fastify: FastifyInstance) {
        fastify.route({
        url: '/2faEnable',
        method: 'POST',
        handler: enable2faHandler,
        schema: {
            body: {
                type: 'object',
                required: ['login'],
                properties: {
                    login: { type: 'string', minLength: 1 }
                }
            }
        }
    });
    fastify.route({
        url: '/2faDisable',
        method: 'POST',
        handler: disable2faHandler,
        schema: {
            body: {
                type: 'object',
                required: ['login'],
                properties: {
                    login: { type: 'string', minLength: 1 }
                }
            }
        }
    });
}

async function enable2faHandler(req: FastifyRequest<{ Body: { login: string; }; }>, reply: FastifyReply) {
    const login = req.body.login;
    const user = UserSQL.getUserInstance().getUserByEmailOrUsername(login);
    if (!user) {
        return reply.code(404).send({ message: 'User not found' });
    }
    if (!user.twoFactorAuthSecret) {
        const secretKey = speakeasy.generateSecret({ length: 20, name: "Transcendence 42" });
        if (!secretKey.otpauth_url) {
            return reply.code(500).send({ message: 'Failed to generate QR code: missing otpauth_url' });
        }
        user.twoFactorAuthSecret = secretKey.base32;
        user.twoFactorQRCode = secretKey.otpauth_url;
        await UserSQL.getUserInstance().settwoFactorData(user.id, user.twoFactorAuthSecret, user.twoFactorQRCode).catch(err => {
            console.error("Error setting 2FA secret:", err);
            return reply.code(500).send({ message: 'Failed to set 2FA secret' });
        });
        const qrDataURL = await qrcode.toDataURL(user.twoFactorQRCode).catch(err => {
            console.error("Error generating QR code:", err);
            return reply.code(500).send({ message: 'Failed to generate QR code' });
        });
        return reply.send({ message: '2FA enabled', qrCode: qrDataURL });
    }
    return reply.code(400).send({ message: '2FA is already enabled for this user' });
}

async function disable2faHandler(req: FastifyRequest<{ Body: { login: string; }; }>, reply: FastifyReply) {
    const login = req.body.login;
    const user = UserSQL.getUserInstance().getUserByEmailOrUsername(login);
    if (!user) {
        return reply.code(404).send({ message: 'User not found' });
    }
    if (user.twoFactorAuthSecret) {
        user.twoFactorAuthSecret = "";
        user.twoFactorQRCode = "";
        user.hasDoubleAuth = false;
        await UserSQL.getUserInstance().settwoFactorData(user.id, user.twoFactorAuthSecret, user.twoFactorQRCode).catch(err => {
            console.error("Error disabling 2FA:", err);
            return reply.code(500).send({ message: 'Failed to disable 2FA' });
        });
        await UserSQL.getUserInstance().update2FAStatus(user.id, false).catch(err => {
            console.error("Error updating 2FA status:", err);
            return reply.code(500).send({ message: 'Failed to update 2FA status' });
        });
        console.log("2FA disabled for user:", user.username);
        return reply.send({ message: '2FA disabled' });
    }
    return reply.code(400).send({ message: '2FA is not enabled for this user' });
}