import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { GameMap } from "../../game/GameMap.js";

export default async function StartGame(fastify: FastifyInstance) {
	fastify.route({
		url: "/getSettings/",
		method: "POST",
		handler: getSettingsHandler,
	});
}

async function getSettingsHandler(
	request: FastifyRequest<{ Body: { gameId: string } }>,
	reply: FastifyReply,
) {
	try {
		const settings = GameMap.getGameFromId(
			request.body.gameId,
		)?.getSettings();
		return reply.code(200).send(settings);
	} catch (err) {
		console.error("Error in getSettingsHandler:", err);
		return reply.code(500).send({ error: err });
	}
}
