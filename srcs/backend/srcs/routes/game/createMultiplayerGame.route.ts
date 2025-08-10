import { v4 as uuidv4 } from "uuid";
import { EGameType, GameBack } from "../../game/GameBack.js";
import { GameMap } from "../../game/GameMap.js";
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import {
	createMultiplayerGameSchema,
	createMultiplayerGameSchemaBodyType,
} from "../../schemas/createMultiplayerGame.schema.js";

export default async function CreateMultiplayerGame(fastify: FastifyInstance) {
	fastify.route({
		url: "/createMultiplayerGame/",
		method: "POST",
		handler: CreateMultiplayerGameHandler,
		schema: { body: createMultiplayerGameSchema },
	});
}

async function CreateMultiplayerGameHandler(
	request: FastifyRequest<{ Body: createMultiplayerGameSchemaBodyType }>,
	reply: FastifyReply,
) {
	const body = request.body;

	try {
		const haveGame = GameMap.getGameFromUserId(body.playerId);
		const waitGame = GameMap.getGameWaitFromUserId(body.playerId);
		if (haveGame || waitGame)
			return reply.code(500).send();
		if (GameMap.getWaitlistSize() === 0) {
			const gameId = uuidv4();
			let game = new GameBack(gameId, EGameType.PVPREMOTE, body.playerId);
			GameMap.addGame(game);
			GameMap.printWaitlist();
			GameMap.printMap();
			return reply.code(200).send({ gameId: gameId, userNum: 1 });
		}
		const firstGame = GameMap.getOldestRemoteGame();
		if (firstGame) {
			firstGame.addNewPlayer(body.playerId);
			GameMap.printWaitlist();
			GameMap.printMap();
			return reply
				.code(200)
				.send({ gameId: firstGame.getId(), userNum: 2 });
		}
		return reply.code(500).send("Error");
	} catch (err) {
		console.error("Error in CreateGameHandler:", err);
		return reply.code(500).send({ error: err });
	}
}
