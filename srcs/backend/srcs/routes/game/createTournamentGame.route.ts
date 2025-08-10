import { v4 as uuidv4 } from "uuid";
import { GameData } from "../../classes/GameData.js";
import { EGameType, GameBack } from "../../game/GameBack.js";
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import {
	createTournamentGameSchema,
	createTournamentGameSchemaBodyType,
} from "../../schemas/createTournamentGame.schema.js";
import { GameMap } from "../../game/GameMap.js";

export default async function CreateTournamentGame(fastify: FastifyInstance) {
	fastify.route({
		url: "/createTournamentGame/",
		method: "POST",
		handler: CreateTournamentGameHandler,
		schema: { body: createTournamentGameSchema },
	});
}

async function CreateTournamentGameHandler(
	request: FastifyRequest<{ Body: createTournamentGameSchemaBodyType }>,
	reply: FastifyReply,
) {
	const body = request.body;

	try {
		const gameId = uuidv4();
		let game = new GameBack(gameId, EGameType.PVPTOURNAMENT, body.player1Id);
		GameMap.addGame(game);
		return reply.code(200).send(gameId);
	} catch (err) {
		console.error("Error in CreateLocalGameHandler:", err);
		return reply.code(500).send({ error: err });
	}
}
