import { wss } from "../server.js";
import { FastifyInstance } from "fastify";
import { chatHandler, sendMessageHistory } from "./chat.js";
import {
	disconnectClientFromGame,
	gameHandler,
	getIdFromClientsMaps,
	TypeGameConnect,
} from "./game.js";
import { WebSocket } from "ws";
import { UserSQL } from "../classes/SQL/UserSQL.js";
import { E_UserStatus } from "../classes/User.js";

let userConnectedMap: Map<string, WebSocket> = new Map();

export enum EnumMessageType {
	TEXT = "text",
	PROFILE = "profile",
	MP = "mp",
	TOURNAMENT = "tournament",
}

export type TypeMessage = {
	id: string;
	authorId: string;
	content: string;
	date: string;
	type: EnumMessageType;
};

enum EnumWebSocketType {
	CHAT = "chat",
	GAME = "game",
	SETTINGS = "settings",
	DISCONNECTION = "disconnection",
	CONNECTION = "connection"
}

type TypeConnection = {
	userId: string;
}

export function getIdFromChatMap(websocket: WebSocket): string {
	for (const [key, ws] of userConnectedMap.entries()) {
		if (ws === websocket) return key;
	}
	return "";
}

type WebSocketType = {
	websockettype: EnumWebSocketType;
	content: TypeMessage | TypeGameConnect | TypeConnection;
};

async function webSocketRegister(fastify: FastifyInstance) {
	// DISPATCHER
	wss.on("connection", (ws) => {

		sendMessageHistory(ws);
		ws.on("message", (message) => {
			const data: WebSocketType = JSON.parse(message.toString());
			if (data.websockettype === EnumWebSocketType.CHAT)
				chatHandler(message);
			else if (data.websockettype === EnumWebSocketType.GAME)
				gameHandler(ws, data.content as TypeGameConnect);
			else if (data.websockettype === EnumWebSocketType.CONNECTION) {
				const content = data.content as TypeConnection;
				const userId: string = content.userId
				userConnectedMap.set(userId, ws);
				UserSQL.getUserInstance().updateStatus(userId, E_UserStatus.ONLINE).then().catch(err => console.error(err));
			}
		});

		ws.on("close", () => {
			const userChatId: string = getIdFromChatMap(ws);
			userConnectedMap.delete(userChatId);
			UserSQL.getUserInstance().updateStatus(userChatId, E_UserStatus.DISCONNECTED).then().catch(err => console.error(err));
			const userId: string = getIdFromClientsMaps(ws);
			disconnectClientFromGame(userId);
		});
	});

	fastify.server.on("upgrade", (request, socket, head) => {
		const requestUrl = new URL(
			request.url || "",
			`https://${request.headers.host}`,
		);
		const pathname = requestUrl.pathname;

		if (pathname === "/ws/chat" || pathname === "/ws/game") {
			wss.handleUpgrade(request, socket, head, (ws) => {
				wss.emit("connection", ws, request);
			});
		} else {
			socket.destroy();
		}
	});
}

export { webSocketRegister };
