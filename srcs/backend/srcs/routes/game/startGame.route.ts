import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import {
	startGameSchema,
	startGameSchemaBodyType,
} from "../../schemas/startGame.schema.js";
import { GameMap } from "../../game/GameMap.js";

export default async function StartGame(fastify: FastifyInstance) {
	fastify.route({
		url: "/startGame/",
		method: "POST",
		handler: StartGameHandler,
		schema: { body: startGameSchema },
	});
}

async function StartGameHandler(
	request: FastifyRequest<{ Body: startGameSchemaBodyType }>,
	reply: FastifyReply,
) {
	try {
		const game = GameMap.getGameFromId(request.body.gameId);
		if (game) {
			game.playerReady(request.body.userId);
		} else
			console.error("Error in StartGameHandler: something gone wrong.");
	} catch (err) {
		console.error("Error in StartGameHandler:", err);
		return reply.code(500).send({ error: err });
	}
}
