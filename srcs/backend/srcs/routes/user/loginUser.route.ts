import fastify, { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { loginUserSchema, loginUserSchemaBody } from "../../schemas/loginUser.schema.js";
import { UserSQL } from "../../classes/SQL/UserSQL.js";
import bcrypt from "bcrypt"

export default async function loginUser(fastify: FastifyInstance) {
	fastify.route({
		url: '/loginUser',
		method: 'POST',
		handler: loginUserHandler,
		schema: { body: loginUserSchema }
	})
}

function isEmail(email: string): boolean {
	const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return re.test(email);
}

async function loginUserHandler(request: FastifyRequest<{ Body: loginUserSchemaBody }>, reply: FastifyReply) {
	const body = request.body;

	const dbInstance = UserSQL.getUserInstance();
	console.log("Login attempt with body:", body.login, body.password, body.token);
	if (body.token) {
		reply.server.jwt.verify(body.token);
		return reply.send({ message: 'Token is valid', token: body.token });
	}
	if (!body.login || !body.password) {
		return reply.code(400).send({ message: 'Login and password are required' });
	}
	if (isEmail(body.login)) {
		if (!dbInstance.isEmailValid(body.login)) {
			return reply.code(400).send({ message: 'Email not found' });
		}
	} else {
		if (!dbInstance.isUsernameValid(body.login)) {
			return reply.code(400).send({ message: 'Username not found' });
		}
	}
	const loginExists = dbInstance.getUserByEmailOrUsername(body.login);
	if (!loginExists) {
		return reply.code(400).send({ message: 'Login not found' });
	}
	const passwordMatch = await bcrypt.compare(body.password, dbInstance.getPasswordByUsernameOrEmailOrId(body.login));
	if (!passwordMatch) {
		return reply.code(401).send({ message: 'Invalid password' });
	}

	const token = reply.server.jwt.sign({
		login: body.login,
		timestamp: Date.now()
	});
	const user = dbInstance.getUserByEmailOrUsername(body.login);
	if (user && user.hasDoubleAuth) {
		console.log("User has double authentication enabled, generating QR code");
		return reply.send({ message: 'Scan the QR code', login: body.login, doubleFA: true });
	} else if (user) {
		user.lastLogin = new Date().toISOString();
		await dbInstance.updateUser(user).catch(err => {
			return reply.code(500).send({ message: 'Failed to update user last login' });
		});
		return reply.send({ message: 'Login successful', login: body.login, token });
	}
	return reply.code(400).send({ message: 'Invalid login' });
}
