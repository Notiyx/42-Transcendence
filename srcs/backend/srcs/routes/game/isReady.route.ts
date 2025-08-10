import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import {
	isReadySchema,
	isReadySchemaBodyType,
} from "../../schemas/isReady.schema.js";
import { GameMap } from "../../game/GameMap.js";

export default async function IsReady(fastify: FastifyInstance) {
	fastify.route({
		url: "/isReady/",
		method: "POST",
		handler: IsReadyHandler,
		schema: { body: isReadySchema },
	});
}

async function IsReadyHandler(
	request: FastifyRequest<{ Body: isReadySchemaBodyType }>,
	reply: FastifyReply,
) {
	try {
		GameMap.getGameFromId(request.body.gameId)?.clientIsReady();
	} catch (err) {
		console.error("Error in IsReadyHandler:", err);
		return reply.code(500).send({ error: err });
	}
}
