import { v4 as uuidv4 } from "uuid";
import { GameData } from "../../classes/GameData.js";
import { EGameType, GameBack } from "../../game/GameBack.js";
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import {
	createLocalGameSchema,
	createLocalGameSchemaBodyType,
} from "../../schemas/createLocalGame.schema.js";
import { GameMap } from "../../game/GameMap.js";

export default async function CreateLocalGame(fastify: FastifyInstance) {
	fastify.route({
		url: "/createLocalGame/",
		method: "POST",
		handler: CreateLocalGameHandler,
		schema: { body: createLocalGameSchema },
	});
}

async function CreateLocalGameHandler(
	request: FastifyRequest<{ Body: createLocalGameSchemaBodyType }>,
	reply: FastifyReply,
) {
	const body = request.body;

	try {
		// add to database
		// const dbInstance = GameSQL.getUserInstance();
		// const game: GameData = await dbInstance.addGameFromIds(
		// 	body.player1Id,
		// 	body.player2Id,
		// );
		// return reply.code(200).send(game.toJson());
		const haveGame = GameMap.getGameFromUserId(body.player1Id);
		const waitGame = GameMap.getGameWaitFromUserId(body.player1Id);
		if (haveGame || waitGame)
			return reply.code(500).send();
		const gameId = uuidv4();
		let game = new GameBack(gameId, EGameType.PVPLOCAL, body.player1Id);
		GameMap.addGame(game);
		return reply.code(200).send(gameId);
	} catch (err) {
		console.error("Error in CreateLocalGameHandler:", err);
		return reply.code(500).send({ error: err });
	}
}
