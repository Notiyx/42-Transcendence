import { GameBack } from "../../game/GameBack.js";
import { GameMap } from "../../game/GameMap.js";
import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";

export default async function getInvitationId(fastify: FastifyInstance) {
  fastify.route({
    url: "/getInvitationId/:userId",
    method: "GET",
    handler: getInvitationIdHandler,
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
  fastify.route({
    url: "/getInvitationByGameId/:gameId",
    method: "GET",
    handler: getInvitationByGameId,
    schema: {
      params: {
        type: "object",
        required: ["gameId"],
        properties: {
          gameId: { type: "string", minLength: 1 },
        },
      },
    },
  });
}

async function getInvitationIdHandler(
  request: FastifyRequest<{ Params: { userId: string } }>,
  reply: FastifyReply
) {
  const userId = request.params.userId;
  GameMap.printWaitlist();
  GameMap.printMap();
  const game: GameBack | null = GameMap.getGameFromUserId(userId);
  console.log("check invitation : ", game);
  if (game) {
    return reply.code(200).send({ gameId: game.getId() });
  } else {
    return reply.code(500).send();
  }
}

async function getInvitationByGameId(
  request: FastifyRequest<{ Params: { gameId: string } }>,
  reply: FastifyReply
) {
  const gameId = request.params.gameId;
  GameMap.printWaitlist();
  GameMap.printMap();
  const game: GameBack | undefined = GameMap.getGameFromId(gameId)
  console.log("check invitation : ", game);
  if (game) {
    return reply.code(200).send({ gameId: game.getId() });
  } else {
    return reply.code(500).send();
  }
}
