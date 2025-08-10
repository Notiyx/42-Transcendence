import fs from "fs";
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { GameSettings } from "../../game/GameSettings";

export default async function GetGraphicsSettings(fastify: FastifyInstance) {
	fastify.route({
		url: "/getDefaultGraphicsSettings/",
		method: "GET",
		handler: getDefaultGraphicsSettingsHandler,
	});
}

async function getDefaultGraphicsSettingsHandler(
	request: FastifyRequest<{}>,
	reply: FastifyReply,
) {
	try {
		let settings: GameSettings = JSON.parse(
			fs.readFileSync(
				"/backend/dist/game/defaultGraphicsSettings.json",
				"utf-8",
			),
		) as GameSettings;
		return reply.code(200).send(settings);
	} catch (err) {
		console.error("Error in getDefaultGraphicsSettingsHandler:", err);
		return reply.code(500).send({ error: err });
	}
}
