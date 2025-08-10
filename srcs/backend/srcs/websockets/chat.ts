import { wss } from "../server.js";
import { RawData, WebSocket } from "ws";

const messageHistory: string[] = []
const MAX_HISTORY = 100;

async function sendMessageHistory(ws: WebSocket) {
	messageHistory.forEach((msg) => {
		ws.send(msg)
	})
}

async function chatHandler(message: RawData) {

	const msgStr = message.toString()

	messageHistory.push(msgStr)
	if (messageHistory.length > MAX_HISTORY)
		messageHistory.shift()

	wss.clients.forEach((client) => {
		if (client.readyState === client.OPEN) {
			client.send(msgStr);
		}
	})
}

export { sendMessageHistory, chatHandler }
