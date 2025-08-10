import "../../gameFont.css";
import Game, { EGameState } from "../game/Game";
import ft_api from "../components/ft_axios";
import { EGameType } from "../game/Game";
import { getWebSocket } from "../components/ft_websocket";
import i18next from "../i18n";
import {
	EnumWebSocketType,
	type TypeGameConnect,
	type WebSocketType,
} from "../@types/ft_types.d";
import { Tournament } from "../game/Tournament";
import ft_Notification from "../components/ft_notification";
import { switchPage } from "../main";

async function forceLoadOrbitron(): Promise<void> {
	const orbitron = new FontFace(
		"Orbitron",
		"url(/fonts/Orbitron-Regular.woff2)",
		{ style: "normal", weight: "400" },
	);

	await orbitron.load();
	document.fonts.add(orbitron);
	await document.fonts.ready;
}

async function createGame(
	userId: string,
	gameType: EGameType,
	content: HTMLElement,
) {
	await forceLoadOrbitron();
	if (gameType === EGameType.PVPREMOTE) {
		ft_api.game
			.createMultiplayer({
				playerId: userId,
			})
			.then((data) => {
				setGameInstance(
					new Game(
						data.gameId,
						EGameState.WAITING,
						gameType,
						userId,
						data.userNum,
					),
				);
			})
			.catch(() => {
				console.error("Error: cannot create multiplayer");
				switchPage("/profile");
				ft_Notification.alert("error.alreadyIngame", "error");
			});
	} else if (gameType === EGameType.PVPLOCAL) {
		ft_api.game
			.createLocal({
				player1Id: userId,
			})
			.then((gameId: string) => {
				setGameInstance(
					new Game(gameId, EGameState.STARTMENU, gameType, userId, 1),
				);
				content.append(getGameInstance()!.getCanvas());
			})
			.catch(() => {
				console.error("Error: cannot create local game");
				switchPage("/profile");
				ft_Notification.alert("error.alreadyIngame", "error");
			});
	} else if (gameType === EGameType.PVPTOURNAMENT) {
		const array = localStorage.getItem("setOfTournamentAliases");
		if (array) new Tournament(JSON.parse(array), content);
		else ft_Notification.alert(i18next.t("error.tournamentCreation"));
	}
}

let gameInstance: Game | null = null;

export function setGameInstance(game: Game) {
	gameInstance = game;
}

export function getGameInstance() {
	return gameInstance;
}

export function setGameInstanceNull(): void {
	gameInstance = null;
}

function ft_Play(userId: string, gameType: EGameType) {
	const content = document.createElement("div");
	content.id = "divContent";

	const messageContent: TypeGameConnect = {
		player1Id: userId,
		gameType: gameType,
	};
	const message: WebSocketType = {
		websockettype: EnumWebSocketType.GAME,
		content: messageContent,
	};

	const ws = getWebSocket();

	if (ws && ws.readyState === WebSocket.CONNECTING) {
		ws.addEventListener(
			"open",
			() => {
				ws?.send(JSON.stringify(message));
				createGame(userId, gameType, content);
			},
			{ once: true },
		);
	} else if (ws && ws.readyState === WebSocket.OPEN) {
		setGameInstanceNull();
		ws.send(JSON.stringify(message));
		createGame(userId, gameType, content);
	} else {
		console.error("WebSocket not available or closed.");
	}

	content.className = "w-full h-full flex justify-center items-center pt-0";

	return content;
}

export default ft_Play;
