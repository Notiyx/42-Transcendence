import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { UserSQL } from "../../classes/SQL/UserSQL.js";
import { User, E_UserStatus } from "../../classes/User.js";

function v4() { 
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

export default async function googleAuth(fastify: FastifyInstance) {
    fastify.route({
        url: '/loginWithGoogle' ,
        method: 'POST',
        handler: loginWithGoogleHandler,
        schema: {
            body: {
                type: 'object',
                required: ['email'],
                properties: {
                    email: { type: 'string', format: 'email' }
                }
            }
        }
    });

    fastify.route({
        url: '/createWithGoogle',
        method: 'POST',
        handler: createWithGoogleHandler,
        schema: {
            body: {
                type: 'object',
                required: ['email', 'username', 'name', 'picture'],
                properties: {
                    email: { type: 'string', format: 'email' },
                    username: { type: 'string', minLength: 1 },
                    name: { type: 'string', minLength: 1 },
                    picture: { type: 'string' }
                }
            }
        }
    });
}

async function loginWithGoogleHandler( request: FastifyRequest<{ Body: { email: string } }>, reply: FastifyReply ) {
    const { email } = request.body;

    try {
        const dbInstance = UserSQL.getUserInstance();
        const user = dbInstance.getUserByEmail(email);

        if (!user) {
            return reply.code(404).send({ message: 'User not found' });
        }

        user.lastLogin = new Date().toISOString();
        user.status = E_UserStatus.ONLINE;

        await dbInstance.updateUser(user);

        const token = reply.server.jwt.sign({
            login: user.email,
            timestamp: Date.now()
        });

        return reply.send({ message: 'Login successful', token, login: user.username, qrCode: user.hasDoubleAuth });
    } catch (err) {
        console.error("Error in loginWithGoogleHandler:", err);
        return reply.code(500).send({ error: 'Internal server error' });
    }
}

async function createWithGoogleHandler( request: FastifyRequest<{ Body: { email: string; username: string; name: string; picture: string } }>, reply: FastifyReply) {
    const { email, username, name, picture } = request.body;

    try {
        const dbInstance = UserSQL.getUserInstance();

        if (dbInstance.isEmailValid(email)) {
            return reply.code(409).send({ message: 'Email already exists' });
        }

        if (dbInstance.isUsernameValid(username)) {
            return reply.code(409).send({ message: 'Username already exists' });
        }

        const userId = v4();
        const newUser = new User( userId, picture, username, email, '', [], [], [], E_UserStatus.ONLINE, new Date().toISOString(), false, '', '');

        await dbInstance.addNewUser(newUser);

        const token = reply.server.jwt.sign({
            login: email,
            timestamp: Date.now()
        });

        return reply.send({ message: 'User created successfully', token, login: username });
    } catch (err) {
        console.error("Error in createWithGoogleHandler:", err);
        return reply.code(500).send({ error: 'Internal server error' });
    }
}
