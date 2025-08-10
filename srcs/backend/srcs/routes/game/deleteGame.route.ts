import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { disconnectClientFromGame } from "../../websockets/game.js";

export default async function deleteGame(fastify: FastifyInstance) {
	fastify.route({
		url: "/deleteGame/",
		method: "POST",
		handler: deleteGameHandler,
	});
}

async function deleteGameHandler(
	request: FastifyRequest<{ Body: { userId: string } }>,
	reply: FastifyReply,
) {
	const body = request.body;

	try {
		disconnectClientFromGame(body.userId);
		return reply.code(200).send();
	} catch (err) {
		console.error("Error in deleteGameHandler:", err);
		return reply.code(500).send({ error: err });
	}
}
