import * as BABYLON from "@babylonjs/core";
import Ball from "./Ball.js";
import Terrain from "./Terrain.js";
import Player from "./Player.js";
import Hud from "./Hud.js";
import { getColor, createNeonMaterial } from "./utils.js";
import ft_api from "../components/ft_axios.js";
import type { GameDTOData } from "./GameDTO.js";
import { GameSettings, type GameSettingsData } from "./GameSettings.js";
import type { GraphicsSettings } from "./GraphicsSettings.js";
import { Inspector } from "@babylonjs/inspector";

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

export default class Game {
	private _id: string;
	private _userId: string;
	private _userNum: number;
	private _canvas: HTMLCanvasElement;
	private _engine: BABYLON.Engine;
	private _scene: BABYLON.Scene;
	private _camera!: BABYLON.ArcRotateCamera;
	private _state: EGameState;
	private _type: EGameType;
	private _hud!: Hud;
	private _ball!: Ball;
	private _player1!: Player;
	private _player2!: Player;
	private _settings!: GameSettings;
	private _graphicsSettings!: GraphicsSettings;
	private _isUserReady: boolean;
	private _gameLoaded: boolean;
	private _inputActivated: boolean;

	constructor(
		id: string,
		state: EGameState,
		type: EGameType,
		userId: string,
		userNum: number,
	) {
		this._gameLoaded = false;
		this._inputActivated = false;
		this._id = id;
		this._userId = userId;
		this._userNum = userNum;
		this._canvas = this._createCanvas();
		this._engine = new BABYLON.Engine(this._canvas, true);
		this._scene = new BABYLON.Scene(this._engine);
		this._state = state;
		this._type = type;
		this._isUserReady = false;
		ft_api.game
			.getDefaultGraphicsSettings()
			.then((settings) => {
				this._graphicsSettings = settings;
				ft_api.game.getSettings(this._id).then((settings) => {
					if (settings) {
						this._settings = settings;
						this._main();
					} else {
						ft_api.game.getDefaultSettings().then((settings) => {
							this._settings = settings;
							this._main();
						});
					}
				});
			})
			.catch((err) => {
				console.error("Error in get defaultGraphicsSettings: " + err);
			});
	}

	private async _main(): Promise<void> {
		await this._loadGame();
		window.addEventListener("resize", () => {
			if (this._state == EGameState.PLAYING) return;
			this._resizeCanvas(this._canvas);
			this._engine.resize(true);
		});

		// window.addEventListener("keydown", (ev) => {
		// 	// Shift+Ctrl+Alt+I
		// 	if (
		// 		ev.shiftKey &&
		// 		ev.ctrlKey &&
		// 		ev.altKey &&
		// 		(ev.key === "I" || ev.key === "i")
		// 	) {
		// 		if (this._scene.debugLayer.isVisible()) {
		// 			Inspector.Hide();
		// 		} else {
		// 			Inspector.Show(this._scene, { embedMode: true });
		// 		}
		// 	}
		// });

		// resize the view to the canvas size
		this._scene.onReadyObservable.addOnce(() => {
			this._engine.resize(true);
		});

		await ft_api.game.isReady(this._id);
		this._engine.runRenderLoop(() => {
			this._scene.render();
		});
	}

	public getGameState(): EGameState {
		return this._state;
	}

	public updateGameData(dto: GameDTOData) {
		if (!this._gameLoaded) return;
		this._ball.mesh.position.x = dto.ballPosition[0];
		this._ball.mesh.position.z = dto.ballPosition[1];
		this._player1.paddle.mesh.position.x = dto.paddle1Position;
		this._player2.paddle.mesh.position.x = dto.paddle2Position;
		if (this._player1.score != dto.scorePlayer1) {
			this._player1.scoreTexture.uOffset = -0.2;
			this._player1.score = dto.scorePlayer1;
			this._player1.scoreDisplay.text = dto.scorePlayer1.toString();
		}
		if (this._player2.score != dto.scorePlayer2) {
			this._player2.scoreTexture.uOffset = -0.2;
			this._player2.score = dto.scorePlayer2;
			this._player2.scoreDisplay.text = dto.scorePlayer2.toString();
		}
		this._state = dto.gameState;
		this._handleGameState(dto);
	}

	private _handleGameState(dto: GameDTOData) {
		if (this._state == EGameState.WAITING)
			this._hud.displayInfo(
				"Waiting for other player to connect...",
				EGameType.PVPREMOTE,
			);
		if (this._state == EGameState.STARTMENU) this._hud.hideInfo();
		if (this._state == EGameState.WAITREADY) {
			if (this._isUserReady)
				this._hud.displayInfo(
					"Waiting for other player to be ready...",
					EGameType.PVPREMOTE,
				);
			else
				this._hud.displayInfo(
					"Other player is waiting for you...",
					EGameType.PVPREMOTE,
				);
		}
		if (this._state == EGameState.PLAYING) {
			this._hud.hideInfo();
			if (!this._inputActivated) {
				this._start();
				this._inputActivated = true;
			}
		}
		if (this._state == EGameState.ENDGAME) this._stop(dto.winnerId);
		if (this._state == EGameState.DISCONNECT) this._disconnect();
	}

	public getHud(): Hud {
		return this._hud;
	}

	public updateSettings(settingsData: GameSettingsData, reload: boolean) {
		let settings = new GameSettings(settingsData);
		this._settings.ball = settings.ball;
		this._settings.paddle = settings.paddle;
		this._settings.rules = settings.rules;
		this._settings.terrain = settings.terrain;
		if (reload)
			this._loadGame([this._camera.position, this._camera.rotation]);
	}

	public resizeEngine() {
		this._engine.resize(true);
	}

	public disconnectPlayer(userId: string) {
		this._player1.userId === userId
			? (this._player1.userId = "")
			: (this._player2.userId = "");
		const userNum = this._player1.userId === userId ? 1 : 2;
		this._state = EGameState.WAITING;
		this._disconnect();
	}

	private _start() {
		if (this._type === EGameType.PVPREMOTE) {
			if (this._userNum === 1) {
				this._player1.activateControls(this._scene, this._id);
			} else {
				this._player2.activateControls(this._scene, this._id);
			}
		} else {
			this._player1.activateControls(this._scene, this._id);
			this._player2.activateControls(this._scene, this._id);
		}
	}

	private _disconnect() {
		this._player1.deactivateControls(this._scene);
		this._player2.deactivateControls(this._scene);
		this._scene.detachControl();
		this._hud.displayInfo(
			"The other player just disconnected...\nPlease go back to home",
			EGameType.PVPREMOTE,
		);
		this._scene.onKeyboardObservable.clear();
	}

	private _stop(winnerId: number) {
		this._player1.deactivateControls(this._scene);
		this._player2.deactivateControls(this._scene);
		this._inputActivated = false;
		this._scene.onKeyboardObservable.clear();
		this._hud.showEndGameMenu(this._scene, winnerId);
		this._isUserReady = false;
	}

	private async _loadGame(cameraParams?: BABYLON.Vector3[]): Promise<void> {
		let state = this._state;
		this._state = EGameState.LOADING;
		this._gameLoaded = false;
		this._engine.displayLoadingUI();
		this._scene.detachControl();
		this._scene.clearColor = new BABYLON.Color4(0.0588, 0.0901, 0.1647, 1);
		let scene = await this._createScene(cameraParams);
		await this._loadHud(scene);
		this._engine.hideLoadingUI();
		this._scene.dispose();
		this._scene = scene;
		this._gameLoaded = true;
		this._state = state;
	}

	private async _loadHud(scene: BABYLON.Scene) {
		this._hud = new Hud(
			scene,
			this._canvas,
			this._userNum,
			this._type,
			this._settings,
			this._graphicsSettings,
		);
		await this._hud.waitHudReady();

		this._hud.onPlay(() => {
			this._isUserReady = true;
			ft_api.game
				.start(this._id, this._userId)
				.catch((err) => console.error("Error: ft_play:", err));
		});
		this._hud.onRestart(() => {
			this._hud.showStartGameMenu();
		});
		this._hud.selector.onUpdateSettings((reload) => {
			ft_api.game
				.updateSettings(this._id, this._userId, this._settings, reload)
				.then(() => {
					this._loadGame([
						this._camera.position,
						this._camera.rotation,
					]);
				})
				.catch((err) => {
					console.error("error on update settings: ", err);
				});
		});
	}

	private async _createScene(
		cameraParams?: BABYLON.Vector3[],
	): Promise<BABYLON.Scene> {
		// Setup havoc physics engine
		let scene = new BABYLON.Scene(this._engine);
		scene.clearColor = new BABYLON.Color4(0.0588, 0.0901, 0.1647, 1);

		//Setup camera
		this._camera = this._setupSideCamera(scene, cameraParams);

		// Setup light and glow effects
		let spotlight: BABYLON.SpotLight = new BABYLON.SpotLight(
			"spot",
			new BABYLON.Vector3(
				0,
				this._graphicsSettings.dev.terrainLightSize,
				0,
			),
			new BABYLON.Vector3(0, -1, 0),
			Math.PI / 2,
			20,
			scene,
		);
		spotlight.intensity = 0.5;

		let neonWhiteMat = createNeonMaterial(
			scene,
			BABYLON.Color3.White(),
			"neonWhite",
		);

		// Create ball
		this._ball = new Ball(
			neonWhiteMat,
			"ball",
			scene,
			getColor(this._graphicsSettings.ball),
			this._settings,
			this._graphicsSettings,
		);

		const gl = new BABYLON.GlowLayer("glow", scene);
		gl.intensity = this._graphicsSettings.dev.glow;
		const hl = new BABYLON.HighlightLayer("hl", scene);
		hl.blurHorizontalSize = this._graphicsSettings.dev.highlight;
		hl.blurVerticalSize = this._graphicsSettings.dev.highlight;

		// Create terrain
		new Terrain(scene, hl, this._settings, this._graphicsSettings);

		// Create players
		this._player1 = new Player(
			scene,
			this._userId,
			1,
			getColor(this._graphicsSettings.player1),
			neonWhiteMat,
			hl,
			this._type == EGameType.PVPREMOTE
				? ["ArrowUp", "ArrowDown"]
				: ["w", "s"],
			this._settings,
			this._graphicsSettings,
		);
		this._player2 = new Player(
			scene,
			"",
			2,
			getColor(this._graphicsSettings.player2),
			neonWhiteMat,
			hl,
			["ArrowUp", "ArrowDown"],
			this._settings,
			this._graphicsSettings,
		);

		return scene;
	}

	private _setupSideCamera(
		scene: BABYLON.Scene,
		cameraParams?: BABYLON.Vector3[],
	): BABYLON.ArcRotateCamera {
		let camera: BABYLON.ArcRotateCamera = new BABYLON.ArcRotateCamera(
			"Camera",
			0,
			Math.PI / 6,
			120,
			BABYLON.Vector3.Zero(),
			scene,
		);
		if (cameraParams) {
			camera.position = cameraParams[0];
			camera.rotation = cameraParams[1];
		}
		camera.upperBetaLimit = Math.PI / 3;
		camera.lowerBetaLimit = 0;
		camera.upperAlphaLimit = Math.PI / 18;
		camera.lowerAlphaLimit = -Math.PI / 18;
		camera.lowerRadiusLimit = 75;
		camera.upperRadiusLimit = 200;
		camera.inputs.remove(camera.inputs.attached.keyboard);
		camera.inputs.remove(camera.inputs.attached.gamepad);
		camera.panningSensibility = 0;
		camera.attachControl(this._canvas, true);
		return camera;
	}

	private _createCanvas(): HTMLCanvasElement {
		let canvas: HTMLCanvasElement = document.createElement("canvas");
		canvas.id = "renderCanvas";
		canvas.tabIndex = 1;
		canvas.focus({ preventScroll: true });
		let content: HTMLDivElement = document.getElementById(
			"divContent",
		)! as HTMLDivElement;
		content.append(canvas);
		this._resizeCanvas(canvas);
		return canvas;
	}

	private _resizeCanvas(canvas: HTMLCanvasElement) {
		let content: HTMLDivElement | null = document.getElementById(
			"divContent",
		) as HTMLDivElement;
		if (!content) return;
		let height = window.innerHeight - 96;
		let contentRatio = content.clientWidth / height;
		if (contentRatio > 1.6) {
			canvas.style.height = "" + height * 0.95 + "px";
			canvas.style.width = "";
		} else {
			canvas.style.width = "" + content.clientWidth * 0.95 + "px";
			canvas.style.height = "";
		}
		canvas.style.aspectRatio = "1.6";
	}

	public getResult(): { player1Score: number; player2Score: number } | null {
		if (this._state == EGameState.ENDGAME) {
			console.log("ENDGAME");
			return {
				player1Score: this._player1.score,
				player2Score: this._player2.score,
			};
		}
		return null;
	}

	public getCanvas() {
		return this._canvas;
	}
}
