import { WebSocket } from "ws";
import { EGameType, GameBack } from "../game/GameBack.js";
import { GameMap } from "../game/GameMap.js";

const clientsMap = new Map<string, WebSocket>();

type TypeGameConnect = {
	player1Id: string;
	gameId: string;
	gameType: EGameType;
};

enum EnumWebSocketType {
	CHAT = "chat",
	GAME = "game",
	SETTINGS = "settings",
	DISCONNECTION = "disconnection",
}

export function getIdFromClientsMaps(websocket: WebSocket): string {
	for (const [key, ws] of clientsMap.entries()) {
		if (ws === websocket) return key;
	}
	return "";
}

export function eraseClientFromMap(userId: string): boolean {
	return clientsMap.delete(userId);
}

export function disconnectClientFromGame(userId: string): void {
	eraseClientFromMap(userId);
	const gameback: GameBack | null = GameMap.getGameFromUserId(userId);
	if (gameback) {
		gameback.handleDisconnectionGameBack(userId);
		GameMap.deleteGame(gameback.getId());
		console.log("Game deleted: ", gameback.getId());
	}
	console.log("Client disconnected");
}

function gameHandler(ws: WebSocket, message: TypeGameConnect) {
	clientsMap.set(message.player1Id, ws);
}

export { gameHandler, clientsMap, TypeGameConnect, EnumWebSocketType };
