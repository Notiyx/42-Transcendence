import fs from "fs";
import path from "path";
import * as BABYLON from "@babylonjs/core";
import { clientsMap, EnumWebSocketType } from "../websockets/game.js";
import HavokPhysics from "@babylonjs/havok";
import BallBack from "./BallBack.js";
import TerrainBack from "./TerrainBack.js";
import PlayerBack from "./PlayerBack.js";
import { isInCollision } from "./utils.js";
import { GameDTO } from "../classes/GameDTO.js";
import { WebSocket } from "ws";
import { GameSettings } from "./GameSettings.js";
import { GameSQL } from "../classes/SQL/GameSQL.js";
import { GameMap } from "./GameMap.js";

export enum EGameType {
	PVPLOCAL,
	PVPREMOTE,
	PVPTOURNAMENT,
}

export enum EGameState {
	LOADING,
	WAITING,
	STARTMENU,
	WAITREADY,
	ENDGAME,
	PLAYING,
	DISCONNECT,
}

export class GameBack {
	private _id: string;
	private _type: EGameType;
	private _engine: BABYLON.NullEngine;
	private _scene: BABYLON.Scene;
	private _ball!: BallBack;
	private _player1!: PlayerBack;
	private _player2!: PlayerBack;
	private _nbOfPlayers!: number;
	private _creationDate!: Date;
	private _dto: GameDTO;
	private _clients: Map<string, WebSocket>;
	private _state: EGameState;
	private _shouldUpdate: boolean;
	private _settings!: GameSettings;
	private _readyPlayers: Map<string, boolean>;

	constructor(id: string, type: EGameType, player1Id: string) {
		this._state = EGameState.WAITING;
		this._id = id;
		this._type = type;
		this._shouldUpdate = false;
		this._readyPlayers = new Map<string, boolean>();
		this._readyPlayers.set(player1Id, false);
		this._nbOfPlayers = 1;
		this._creationDate = new Date();
		this._settings = new GameSettings(
			JSON.parse(
				fs.readFileSync(
					"/backend/dist/game/defaultSettings.json",
					"utf-8",
				),
			),
		);
		this._dto = new GameDTO({
			gameId: this._id,
			gameState: this._state,
			player1id: player1Id,
			player2id: "",
			scorePlayer1: 0,
			scorePlayer2: 0,
			paddle1Position: 0,
			paddle2Position: 0,
			ballPosition: [0, this._settings.ball.size / 2, 0],
			winnerId: 0,
		});
		this._clients = new Map<string, WebSocket>();
		this._setClient(player1Id);
		this._engine = new BABYLON.NullEngine();
		this._scene = new BABYLON.Scene(this._engine);
		this._main();
	}

	public getGameBackFromUserId(userId: string): GameBack | null {
		if (this._player1.userId === userId || this._player2.userId === userId)
			return this;
		return null;
	}

	public getGameBackDate(): Date {
		return this._creationDate;
	}
	public getGameBackType(): EGameType {
		return this._type;
	}

	public handleDisconnectionGameBack(userId: string): void {
		this._clients.delete(userId);
		const message = {
			websockettype: EnumWebSocketType.DISCONNECTION,
			content: { userDisconnectedId: userId },
		};
		this._notifyOtherPlayer(message);
		this._engine.dispose();
		GameMap.printWaitlist();
		GameMap.printMap();
	}

	public getId(): string {
		return this._id;
	}

	public getUserIds(): string[] {
		let userIds: string[] = [];
		this._clients.forEach((client, id) => {
			userIds.push(id);
		});
		return userIds;
	}

	public addNewPlayer(playerId: string): void {
		if (this._nbOfPlayers == 2) return;

		console.log("Second player added.");
		this._readyPlayers.set(playerId, false);
		this._player2.setPlayerId(playerId);
		this._dto.setPlayerId(2, playerId);
		this._nbOfPlayers = 2;
		this._setClient(playerId);
		this._state = EGameState.STARTMENU;
		GameMap.deleteGameFromWaitlist(this._id);
	}

	public getGameDto(): GameDTO {
		return this._dto;
	}

	public playerReady(userId: string) {
		this._readyPlayers.set(userId, true);
		this._state = EGameState.WAITREADY;
		this._shouldUpdate = true;
		if (this._type != EGameType.PVPREMOTE) this._start();
		this._readyPlayers.forEach((isReady, id) => {
			if (userId != id && isReady) this._start();
		});
	}

	private _start() {
		this._state = EGameState.PLAYING;
		this._shouldUpdate = true;
		this._player1.score = 0;
		this._player2.score = 0;
		this._ball.launch();
	}

	public changeKeysState(playerId: number, keysState: [boolean, boolean]) {
		let player: PlayerBack = playerId == 1 ? this._player1 : this._player2;
		player.paddle.keysState = keysState;
	}

	public clientIsReady() {
		this._shouldUpdate = true;
	}

	public getSettings(): GameSettings {
		return this._settings;
	}

	public updateSettings(
		userId: string,
		settings: GameSettings,
		reload: boolean,
	) {
		this._settings = settings;
		const message = {
			websockettype: EnumWebSocketType.SETTINGS,
			content: { settings: this._settings.toJson(), reload: reload },
		};
		this._clients.forEach((client, id) => {
			if (id != userId) {
				client.send(JSON.stringify(message));
			}
		});
		if (reload) this._loadGame();
	}

	private _notifyOtherPlayer(message: any): void {
		if (this._clients.size !== 1) console.error("CLIENTSMAP IS TOO BIG.");

		this._clients.forEach((ws) => {
			ws.send(JSON.stringify(message));
		});
	}

	private _setClient(playerId: string) {
		clientsMap.forEach((ws, id) => {
			if (id === playerId) {
				this._clients.set(id, ws);
				console.log("Client server side: ", id, "; GameId: ", this._id);
			}
		});
	}

	private async _main(): Promise<void> {
		await this._loadGame();

		if (this._type != EGameType.PVPREMOTE)
			this._state = EGameState.STARTMENU;
		this._engine.runRenderLoop(() => {
			this._player1.paddle.updateVelocity();
			this._player2.paddle.updateVelocity();
			this._scene.getPhysicsEngine()?._step(1 / 60);
			this._sendDTO();
		});
	}

	private _stop() {
		this._ball.reposition();
		this._scene.onKeyboardObservable.clear();
		this._player1.paddle._center();
		this._player2.paddle._center();
		this._state = EGameState.ENDGAME;
		if (this._type == EGameType.PVPREMOTE)
			this.addMatchPlayed(
				this._dto.player1id,
				this._dto.player2id,
				this._player1.score,
				this._player2.score,
			);
		this._readyPlayers.forEach((val, id) => {
			this._readyPlayers.set(id, false);
		});
	}

	private _newRound(lastRoundWinner: PlayerBack) {
		if (lastRoundWinner.score == this._settings.rules.scoreToWin) {
			this._dto.winnerId = lastRoundWinner.id;
			this._stop();
		} else this._ball.launch();
	}

	private async _loadGame(): Promise<void> {
		let state = this._state;
		this._state = EGameState.LOADING;
		this._engine.displayLoadingUI();
		this._scene.detachControl();
		this._scene.clearColor = new BABYLON.Color4(0, 0, 0, 1);
		let scene = await this._createScene();
		this._engine.hideLoadingUI();
		this._scene.dispose();
		this._scene = scene;
		this._state = state;
	}

	private _sendDTO() {
		if (!this._shouldUpdate) return;
		this._dto.gameId = this._id;
		this._dto.paddle1Position = this._player1.paddle.getPosition().x;
		this._dto.paddle2Position = this._player2.paddle.getPosition().x;
		this._dto.ballPosition[0] = this._ball.getPosition().x;
		this._dto.ballPosition[1] = this._ball.getPosition().z;
		this._dto.scorePlayer1 = this._player1.score;
		this._dto.scorePlayer2 = this._player2.score;
		this._dto.gameState = this._state;

		const message = {
			websockettype: EnumWebSocketType.GAME,
			content: this._dto.toJson(),
		};
		this._clients.forEach((client) => {
			client.send(JSON.stringify(message));
		});
		if (this._state == EGameState.WAITING) this._shouldUpdate = false;
		if (this._state == EGameState.STARTMENU) this._shouldUpdate = false;
		if (this._state == EGameState.WAITREADY) this._shouldUpdate = false;
		if (this._state == EGameState.ENDGAME) this._shouldUpdate = false;
		if (this._state == EGameState.DISCONNECT) this._shouldUpdate = false;
	}

	private async _createScene(): Promise<BABYLON.Scene> {
		let scene = new BABYLON.Scene(this._engine);

		// Setup havoc physics engine
		const appDir: string = fs.realpathSync(process.cwd());
		const havokPath = path.join(
			appDir,
			"node_modules/@babylonjs/havok/lib/esm/HavokPhysics.wasm",
		);
		const havokWasmBuffer = fs.readFileSync(havokPath);
		const havokWasm = havokWasmBuffer.buffer.slice(
			havokWasmBuffer.byteOffset,
			havokWasmBuffer.byteOffset + havokWasmBuffer.byteLength,
		);

		const havokInstance = await HavokPhysics({
			wasmBinary: havokWasm,
		});

		const hk = new BABYLON.HavokPlugin(true, havokInstance);
		scene.enablePhysics(new BABYLON.Vector3(0, -100, 0), hk);

		//Setup Action manager
		scene.actionManager = new BABYLON.ActionManager(scene);

		// Create terrain
		new TerrainBack(scene, this._settings);

		// Create players
		this._player1 = new PlayerBack(scene, 1, this._settings);
		this._player2 = new PlayerBack(scene, 2, this._settings);

		this._player1.setPlayerId(this._dto.player1id);

		// Create ball
		this._ball = new BallBack(scene, this._settings);

		this._setupCollisionEvents(
			this._player1,
			this._player2,
			this._ball,
			hk,
		);
		return scene;
	}

	private _setupCollisionEvents(
		player1: PlayerBack,
		player2: PlayerBack,
		ball: BallBack,
		hk: BABYLON.HavokPlugin,
	): void {
		const observable = hk.onCollisionObservable;
		observable.add((collisionEvent) => {
			if (
				!isInCollision(collisionEvent, ball.getBody()) ||
				collisionEvent.type !==
					BABYLON.PhysicsEventType.COLLISION_STARTED
			)
				return;
			if (isInCollision(collisionEvent, player1.paddle.getBody()))
				ball.setReboundVelocity(player1.paddle, 1);
			else if (isInCollision(collisionEvent, player2.paddle.getBody()))
				ball.setReboundVelocity(player2.paddle, -1);
		});

		const triggerObservable = hk.onTriggerCollisionObservable;
		triggerObservable.add((collisionEvent) => {
			if (
				collisionEvent.type !== BABYLON.PhysicsEventType.TRIGGER_ENTERED
			)
				return;
			if (isInCollision(collisionEvent, player1.goal.getBody())) {
				player2.scoreGoal();
				this._newRound(player2);
			} else if (isInCollision(collisionEvent, player2.goal.getBody())) {
				player1.scoreGoal();
				this._newRound(player1);
			}
		});
	}

	public async addMatchPlayed(
		userId: string,
		opponentId: string,
		score1: number,
		score2: number,
	): Promise<void> {
		try {
			await GameSQL.getGameInstance().addGameHistory(
				userId,
				opponentId,
				score1,
				score2,
				score1 > score2 ? userId : opponentId,
			);
		} catch (error) {
			console.error("Error adding match played:", error);
		}
	}
}
