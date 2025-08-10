import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import {
	gameMovesSchemaBody,
	gameMovesSchemaBodyType,
} from "../../schemas/gameMoves.schema.js";
import { GameMap } from "../../game/GameMap.js";

export default async function gameMoves(fastify: FastifyInstance) {
	fastify.route({
		url: "/changeKeysState/",
		method: "POST",
		handler: GameMovesHandler,
		schema: { body: gameMovesSchemaBody },
	});
}

async function GameMovesHandler(
	request: FastifyRequest<{
		Body: gameMovesSchemaBodyType;
	}>,
	reply: FastifyReply,
) {
	try {
		const body = request.body;
		const game = GameMap.getGameFromId(body.gameId)
		if (game) {
			game.changeKeysState(body.player, [
				body.upKeyState,
				body.downKeyState,
			]);
			return reply.code(200).send();
		}
		return reply.code(400).send()
	} catch (err) {
		console.error("Error in GameMovesHandler:", err);
		return reply.code(500).send({ error: err });
	}
}

export { gameMoves };
