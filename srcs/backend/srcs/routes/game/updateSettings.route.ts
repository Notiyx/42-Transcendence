import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { GameSettings, GameSettingsData } from "../../game/GameSettings.js";
import { GameMap } from "../../game/GameMap.js";
import { updateSettingsSchema } from "../../schemas/updateSettings.schema.js";

export default async function StartGame(fastify: FastifyInstance) {
	fastify.route({
		url: "/:gameId/updateSettings/",
		method: "POST",
		handler: updateSettingsHandler,
		schema: updateSettingsSchema,
	});
}

async function updateSettingsHandler(
	request: FastifyRequest<{
		Params: { gameId: string };
		Body: { userId: string; settings: GameSettingsData; reload: boolean };
	}>,
	reply: FastifyReply,
) {
	try {
		const { gameId } = request.params;
		const settings = new GameSettings(request.body.settings);
		const userId = request.body.userId;
		const game = GameMap.getGameFromId(gameId);
		const reload = request.body.reload;
		if (game) {
			game.updateSettings(userId, settings, reload);
			return reply.code(200).send();
		}
		console.error("Cannot find gameId: ", gameId);
		return reply.code(404).send({ error: "Game not found" });
	} catch (err) {
		console.error("Error in updateSettingsHandler:", err);
		return reply.code(500).send({ error: err });
	}
}
