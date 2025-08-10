import { GameDTO } from "./GameDTO.js";

class GameData {
	gameId: string;
	playerIds: string[];
	gameDTO: GameDTO;

	constructor(gameId: string, playerIds: string[], gameDTO: GameDTO) {
		this.gameId = gameId;
		this.playerIds = playerIds;
		this.gameDTO = gameDTO;
	}

	toJson() {
		return {
			gameId: this.gameId,
			playerIds: this.playerIds,
			gameDTO: this.gameDTO.toJson(),
		};
	}
}

export { GameData };
