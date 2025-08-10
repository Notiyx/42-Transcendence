import { EGameState } from "../game/GameBack";

type GameDTOData = {
	gameId: string;
	gameState: EGameState;
	player1id: string;
	player2id: string;
	scorePlayer1: number;
	scorePlayer2: number;
	paddle1Position: number;
	paddle2Position: number;
	ballPosition: number[];
	winnerId: number;
};

class GameDTO implements GameDTOData {
	gameId!: string;
	gameState!: EGameState;
	player1id!: string;
	player2id!: string;
	scorePlayer1!: number;
	scorePlayer2!: number;
	paddle1Position!: number;
	paddle2Position!: number;
	ballPosition!: number[];
	winnerId!: number;

	constructor(data: GameDTOData) {
		Object.assign(this, data);
	}

	public setPlayerId(playerNum: number, playerId: string) {
		playerNum === 1 ? this.player1id = playerId : this.player2id = playerId
	}

	public toJson() {
		return {
			gameId: this.gameId,
			gameState: this.gameState,
			player1id: this.player1id,
			player2id: this.player2id,
			scorePlayer1: this.scorePlayer1,
			scorePlayer2: this.scorePlayer2,
			paddle1Position: this.paddle1Position,
			paddle2Position: this.paddle2Position,
			ballPosition: this.ballPosition,
			winnerId: this.winnerId,
		};
	}
}

export { GameDTO, GameDTOData };
