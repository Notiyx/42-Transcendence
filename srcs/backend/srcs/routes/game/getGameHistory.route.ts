import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { GameSQL } from "../../classes/SQL/GameSQL.js";

export default async function GameHistory(fastify: FastifyInstance) {
	fastify.route({
		url: "/getGameHistory/:userId",
		method: "GET",
		handler: getGameHistoryHandler,
		schema: {
			params: {
				type: "object",
				required: ["userId"],
				properties: {
					userId: { type: "string", minLength: 1 },
				},
			},
		},
	});
}

async function getGameHistoryHandler(
	request: FastifyRequest<{ Params: { userId: string } }>,
	reply: FastifyReply,
) {
	try {
		const playerId = request.params.userId;
		let gameHistory;

		if (playerId) {
			gameHistory =
				GameSQL.getGameInstance().getGameHistoryByPlayerId(playerId);
		}
		// console.log("Game history retrieved:", gameHistory);
		return reply.code(200).send(gameHistory);
	} catch (err) {
		console.error("Error in getGameHistoryHandler:", err);
		return reply.code(500).send({ error: err });
	}
}

