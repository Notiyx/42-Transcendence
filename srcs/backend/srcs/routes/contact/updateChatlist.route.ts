import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { ContactSQL } from "../../classes/SQL/ContactSQL.js";


export default async function updateContactChatList(fastify: FastifyInstance) {
  fastify.post('/updateContactChatList/', async (req: FastifyRequest<{ Body: { userId: string; friendId: string; chatList: any[] }; }>, reply: FastifyReply) => {
    const userId = req.body.userId;
    const friendId = req.body.friendId;
    const { chatList } = req.body;

    const dbInstance = ContactSQL.getContactInstance();

    await dbInstance.updateChatList(friendId, userId, chatList);

    return reply.send({ message: 'Chat list updated successfully' });
  });
}