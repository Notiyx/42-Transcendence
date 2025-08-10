import fs from "fs";
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { GameSettings } from "../../game/GameSettings.js";

export default async function StartGame(fastify: FastifyInstance) {
	fastify.route({
		url: "/getDefaultSettings/",
		method: "GET",
		handler: getDefaultSettingsHandler,
	});
}

async function getDefaultSettingsHandler(
	request: FastifyRequest<{}>,
	reply: FastifyReply,
) {
	try {
		const settings = new GameSettings(
			JSON.parse(
				fs.readFileSync(
					"/backend/dist/game/defaultSettings.json",
					"utf-8",
				),
			),
		);
		return reply.code(200).send(settings);
	} catch (err) {
		console.error("Error in getDefaultSettingsHandler:", err);
		return reply.code(500).send({ error: err });
	}
}
