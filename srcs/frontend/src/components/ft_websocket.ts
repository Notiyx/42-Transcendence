import type { GameDTOData } from "../game/GameDTO";
import type { GameSettingsData } from "../game/GameSettings";
import { getGameInstance } from "../pages/ft_play";
import {
	EnumWebSocketType,
	EnumMessageType,
	type WebSocketType,
	type TypeMessage,
} from "../@types/ft_types.d";
import { LiveChatPanel } from "../pages/panel/LiveChatPanel";
import ft_Context from "./ft_context";

let ws: WebSocket | null = null;

function setupWebsocket() {
	try {
		const base_url = import.meta.env.BASE_URL || "localhost";
		const websocket_endpoint =
			import.meta.env.WEBSOCKET_ENDPOINT || "/ws/chat";
		const port_socket = import.meta.env.WEBSOCKET_PORT || 8000;

		ws = new WebSocket(
			"wss://" + base_url + ":" + port_socket + websocket_endpoint,
		);

		ws.addEventListener("open", () => {

			console.log("Connected to chat server");
			ft_Context.onUser((user => {
				ws?.send(JSON.stringify({
					websockettype: EnumWebSocketType.CONNECTION,
					content: { userId: user.id },
				}))
			}), () => { })
		});

		ws.addEventListener("close", () => {
			console.log("Disconnected from chat server");
		});

		ws.addEventListener("message", (event) => {
			try {
				const eventJson: WebSocketType = JSON.parse(event.data);
				if (eventJson.websockettype === EnumWebSocketType.CHAT) {
					const message = eventJson.content as TypeMessage;
					if (message.recipientId === "") {
						LiveChatPanel.getInstance().appendMessage(
							eventJson.content as TypeMessage,
						);
					}
					if (message.type === EnumMessageType.MP) {
						const chatId1 = message.authorId;
						const chatId2 = message.recipientId;
						const panel1 = document.querySelector(
							`[data-chat-id="${chatId1}"]`,
						);
						const panel2 = document.querySelector(
							`[data-chat-id="${chatId2}"]`,
						);
						if (panel1) {
							const instance1 = (panel1 as any)
								.privateChatInstance;
							if (
								instance1 &&
								instance1.appendMessage &&
								instance1.friendId === chatId2
							) {
								instance1.appendMessage(message);
							}
						}
						if (panel2) {
							const instance2 = (panel2 as any)
								.privateChatInstance;
							if (
								instance2 &&
								instance2.appendMessage &&
								instance2.friendId === chatId1
							) {
								instance2.appendMessage(message);
							}
						} else {
							const notifDM =
								document.querySelector<HTMLDivElement>(
									`[data-dm-id="${chatId1}"]`,
								);
							if (notifDM) {
								notifDM.style.display = "block";
							}
						}
					}
				} else if (eventJson.websockettype === EnumWebSocketType.GAME) {
					const game = getGameInstance();
					game?.updateGameData(eventJson.content as GameDTOData);
				} else if (
					eventJson.websockettype === EnumWebSocketType.DISCONNECTION
				) {
					const game = getGameInstance();
					const content = eventJson.content as {
						userDisconnectedId: string;
					};
					game?.disconnectPlayer(content.userDisconnectedId);
				} else if (
					eventJson.websockettype === EnumWebSocketType.SETTINGS
				) {
					const game = getGameInstance();
					const content = eventJson.content as {
						settings: GameSettingsData;
						reload: boolean;
					};
					game?.updateSettings(content.settings, content.reload);
				}
			} catch (error) {
				console.error("Error parsing WebSocket message:", error);
			}
		});

		ws?.addEventListener("error", (event) => {
			console.error("WebSocket error:", event);
		});
	} catch (err) {
		console.error("WebSocket initilization failed:", err);
	}
}

function getWebSocket(): WebSocket | null { return ws; }

export { setupWebsocket, getWebSocket };
