import { EGameType, GameBack } from "./GameBack.js";

class GameMap {
	private static _map: Map<string, GameBack> = new Map<string, GameBack>();
	private static _waitlist: Map<string, GameBack> = new Map<
		string,
		GameBack
	>();

	// GETTERS
	public static getMap(): Map<string, GameBack> {
		return this._map;
	}

	public static getGameFromId(gameId: string) {
		return this._map.get(gameId);
	}

	public static getGameFromUserId(userId: string): GameBack | null {
		for (const value of this._map.values()) {
			const game = value.getGameBackFromUserId(userId);
			if (game) return game;
		}
		return null;
	}

	public static getGameWaitFromUserId(userId: string): GameBack | null {
		for (const value of this._waitlist.values()) {
			const game = value.getGameBackFromUserId(userId);
			if (game) return game;
		}
		return null;
	}

	public static getOldestRemoteGame(): GameBack | null {
		let oldestGame: GameBack | null = null;
		for (const game of this._waitlist.values()) {
			// if (game.getGameBackType() !== EGameType.PVPREMOTE) continue;
			//
			if (
				!oldestGame ||
				game.getGameBackDate() < oldestGame.getGameBackDate()
			)
				oldestGame = game;
		}
		return oldestGame;
	}

	public static getWaitlistSize(): number {
		return this._waitlist.size;
	}

	// SETTERS
	public static addGame(game: GameBack): void {
		this._map.set(game.getId(), game);
		if (game.getGameBackType() == EGameType.PVPREMOTE) {
			this.addGameToWaitlist(game);
		}
	}

	public static deleteGame(gameId: string): void {
		this._map.delete(gameId);
		this.deleteGameFromWaitlist(gameId);
	}

	public static addGameToWaitlist(game: GameBack) {
		this._waitlist.set(game.getId(), game);
	}

	public static deleteGameFromWaitlist(gameId: string) {
		this._waitlist.delete(gameId);
	}

	// PRINTERS
	public static printWaitlist() {
		let count: number = 0;
		console.log("------------------------");
		console.log("Games in WAITLIST: " + this._waitlist.size);
		this._waitlist.forEach((game) => {
			console.log("  - Game " + count + ": " + game.getId());
			console.log("    Users in game:");
			game.getUserIds().forEach((id) => {
				console.log("      - " + id);
			});
		});
		console.log("------------------------");
	}

	public static printMap() {
		let count: number = 0;
		console.log("------------------------");
		console.log("Games in MAP: " + this._map.size);
		this._map.forEach((game) => {
			console.log("  - Game " + count + ": " + game.getId());
			console.log("    Users in game:");
			game.getUserIds().forEach((id) => {
				console.log("      - " + id);
			});
		});
		console.log("------------------------");
	}
}

export { GameMap };
