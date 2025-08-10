import * as BABYLON from "@babylonjs/core";
import "@babylonjs/loaders";
import earcut from "earcut";
import * as GUI from "@babylonjs/gui";
import { createNeonMaterial, getColor } from "./utils";
import type { GameSettings } from "./GameSettings";
import { SettingsSelector } from "./SettingsSelector";
import type { GraphicsSettings } from "./GraphicsSettings";
import { EGameType } from "./Game";

export default class Hud {
	public selector: SettingsSelector;

	private _canvas: HTMLCanvasElement;
	private _manager!: GUI.GUI3DManager;
	private _ui!: GUI.AdvancedDynamicTexture;
	private _material: BABYLON.StandardMaterial;
	private _hl: BABYLON.HighlightLayer;
	private _fontData!: BABYLON.IFontData;
	private _startMenuPanel!: GUI.StackPanel3D;
	private _endMenuPanel!: GUI.StackPanel3D;
	private _endTournamentMenuPanel!: GUI.StackPanel3D;
	private _settings: GameSettings;
	private _graphicsSettings: GraphicsSettings;
	private _inSettingsMenu: boolean;
	private _gameMessage!: GUI.TextBlock;
	private _gameType: EGameType;
	private _isReady: boolean;
	private _playerArrow!: BABYLON.Mesh;
	private _playerId: number;
	private _nextGameButton!: GUI.Button3D;

	constructor(
		scene: BABYLON.Scene,
		canvas: HTMLCanvasElement,
		playerId: number,
		gameType: EGameType,
		settings: GameSettings,
		graphicsSettings: GraphicsSettings,
	) {
		this._isReady = false;
		this._settings = settings;
		this._graphicsSettings = graphicsSettings;
		this._inSettingsMenu = false;
		this._gameType = gameType;
		this._canvas = canvas;
		this._hl = new BABYLON.HighlightLayer("hl", scene);
		this._hl.blurHorizontalSize = this._graphicsSettings.dev.highlight;
		this._hl.blurVerticalSize = this._graphicsSettings.dev.highlight;
		this._playerId = playerId;
		this._material = createNeonMaterial(
			scene,
			BABYLON.Color3.White(),
			"neonWhite",
		);
		this.selector = new SettingsSelector(
			this._settings,
			this._graphicsSettings,
		);
		this.selector.onClose(() => {
			this._inSettingsMenu = false;
		});
		this._getFontData().then((fontData) => {
			this._fontData = fontData;
			this._manager = new GUI.GUI3DManager(scene);
			this._createStartMenu(scene).then(() => {
				this._createEndMenu(scene).then(() => {
					this._createEndTournamentMenu(scene);
					this._showMenu(this._startMenuPanel);
					this._ui =
						GUI.AdvancedDynamicTexture.CreateFullscreenUI("ui");
					this._createInfoMessage();
					window.addEventListener("resize", () => {
						this._resize();
					});
					this._isReady = true;
				});
			});
		});
	}

	private _playCallback?: () => void;

	private _restartCallback?: () => void;

	private _nextGameCallback?: () => void;

	public onPlay(callback: () => void) {
		this._playCallback = callback;
	}

	public onRestart(callback: () => void) {
		this._restartCallback = callback;
	}

	public onNextGame(callback: () => void) {
		this._nextGameCallback = callback;
	}

	public waitHudReady(checkInterval = 50): Promise<void> {
		return new Promise((resolve) => {
			const interval = setInterval(() => {
				if (this._isReady) {
					clearInterval(interval);
					resolve();
				}
			}, checkInterval);
		});
	}

	public showStartGameMenu() {
		if (this._gameType == EGameType.PVPREMOTE)
			this._playerArrow.setEnabled(true);
		this._showMenu(this._startMenuPanel);
	}

	public showEndGameMenu(scene: BABYLON.Scene, winnerId: number) {
		this._updateWinMessage(scene, winnerId);
		if (this._gameType == EGameType.PVPTOURNAMENT)
			this._showMenu(this._endTournamentMenuPanel);
		else this._showMenu(this._endMenuPanel);
	}

	public displayInfo(text: string, gameType?: EGameType) {
		if (gameType && gameType != this._gameType) return;
		this._gameMessage.text = text;
		this._ui.addControl(this._gameMessage);
	}

	public hideInfo() {
		this._ui.removeControl(this._gameMessage);
	}

	public detachNextGameButton() {
		this._endTournamentMenuPanel.removeControl(this._nextGameButton);
	}

	private _resize() {
		this._gameMessage.fontSize = this._canvas.width / 64;
	}

	private _createInfoMessage() {
		this._gameMessage = new GUI.TextBlock("displayMessage", "");
		this._gameMessage.fontFamily = "Orbitron";
		this._gameMessage.color = "white";
		this._gameMessage.outlineColor = "black";
		this._gameMessage.textVerticalAlignment =
			GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
		this._gameMessage.textHorizontalAlignment =
			GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
		this._gameMessage.left = "0.5%";
		this._gameMessage.fontSize = this._canvas.width / 64;
	}

	private async _createStartMenu(scene: BABYLON.Scene) {
		this._startMenuPanel = this._createMenuPanel(scene, "startMenuPanel");
		this._startMenuPanel.isVertical = false;
		this._startMenuPanel.margin = 0;
		let playButton = this._createPlayButton(scene);
		this._startMenuPanel.addControl(playButton);
		this._startMenuPanel.blockLayout = true;
		playButton.position.addInPlace(new BABYLON.Vector3(0, -10, 0));
		if (this._gameType != EGameType.PVPTOURNAMENT) {
			let settingsButton = await this._createSettingsButton(scene);
			this._startMenuPanel.addControl(settingsButton);
			settingsButton.position.addInPlace(
				new BABYLON.Vector3(
					this._settings.terrain.length / 2 - 5,
					-7,
					0,
				),
			);
		}
		if (this._gameType == EGameType.PVPREMOTE)
			this._playerArrow = await this._createPlayerArrow(scene);
		this._hideMenu(this._startMenuPanel);
	}

	private async _createEndMenu(scene: BABYLON.Scene) {
		this._endMenuPanel = this._createMenuPanel(scene, "endMenuPanel");
		this._endMenuPanel.isVertical = true;
		let restartButton = await this._createRestartButton(scene);
		this._endMenuPanel.addControl(restartButton);
		this._hideMenu(this._endMenuPanel);
	}

	private _createEndTournamentMenu(scene: BABYLON.Scene) {
		this._endTournamentMenuPanel = this._createMenuPanel(
			scene,
			"endMenuPanel",
		);
		this._endTournamentMenuPanel.margin = 4;
		this._endTournamentMenuPanel.isVertical = true;
		this._nextGameButton = this._createNextGameButton(scene);
		this._endTournamentMenuPanel.addControl(this._nextGameButton);
		this._hideMenu(this._endTournamentMenuPanel);
	}

	private _updateWinMessage(scene: BABYLON.Scene, winnerId: number) {
		this._endMenuPanel.children.forEach((control) => {
			if (control.name === "winMessage") {
				this._endMenuPanel.removeControl(control);
				control.dispose();
				scene.getMeshByName("winMessageMesh")?.dispose();
			}
		});
		if (winnerId != 0) {
			let winTextButton = this._createWinMessage(scene, winnerId);
			if (this._gameType == EGameType.PVPTOURNAMENT)
				this._endTournamentMenuPanel.addControl(winTextButton);
			else this._endMenuPanel.addControl(winTextButton);
		}
	}

	private async _createPlayerArrow(
		scene: BABYLON.Scene,
	): Promise<BABYLON.Mesh> {
		const mesh: BABYLON.Mesh = (
			await BABYLON.ImportMeshAsync("../src/game/assets/arrow.glb", scene)
		).meshes[0].getChildMeshes()[0] as BABYLON.Mesh;
		mesh.scaling = new BABYLON.Vector3(12, 12, 12);
		mesh.material = this._material.clone("arrow");
		console.log("PLAYER ID: ", this._playerId);
		if (this._playerId == 1) {
			mesh.rotation = new BABYLON.Vector3(0, Math.PI, Math.PI / 2);
			mesh.position = new BABYLON.Vector3(
				0,
				-5,
				-this._settings.terrain.length / 2 - 10,
			);
			this._hl.addMesh(mesh, getColor(this._graphicsSettings.player1));
		}
		if (this._playerId == 2) {
			mesh.rotation = new BABYLON.Vector3(0, 0, Math.PI / 2);
			mesh.position = new BABYLON.Vector3(
				0,
				-5,
				this._settings.terrain.length / 2 + 10,
			);
			this._hl.addMesh(mesh, getColor(this._graphicsSettings.player2));
		}
		return mesh;
	}

	private async _getFontData(): Promise<BABYLON.IFontData> {
		let fontData = await (
			await fetch("../src/fonts/Orbitron ExtraBold_Regular.json")
		).json();
		return fontData;
	}

	private _createMenuPanel(
		scene: BABYLON.Scene,
		name: string,
	): GUI.StackPanel3D {
		let node: BABYLON.TransformNode = new BABYLON.TransformNode(
			"panelTransform",
			scene,
		);
		let panel = new GUI.StackPanel3D(false);
		panel.name = name;
		panel.margin = -2;
		node.position = new BABYLON.Vector3(
			-this._settings.terrain.width / 2 - 10,
			11,
			0,
		);
		node.rotation = new BABYLON.Vector3(Math.PI / 4, -Math.PI / 2, 0);
		this._manager.addControl(panel);
		panel.linkToTransformNode(node);
		return panel;
	}

	private _hideMenu(menuPanel: GUI.StackPanel3D) {
		menuPanel.children.forEach((control) => {
			control.isVisible = false;
		});
	}

	private _showMenu(menuPanel: GUI.StackPanel3D) {
		menuPanel.children.forEach((control) => {
			control.isVisible = true;
		});
	}

	private _createPlayButton(scene: BABYLON.Scene): GUI.MeshButton3D {
		// Create text mesh
		let text: BABYLON.Mesh = BABYLON.MeshBuilder.CreateText(
			"play",
			"PLAY",
			this._fontData,
			{
				size: 8,
				resolution: 64,
				depth: 3,
			},
			scene,
			earcut,
		)!;
		text.material = this._material.clone("playMat");
		this._hl.addMesh(text, BABYLON.Color3.Teal());
		text.setEnabled(false);

		// Create 3D button
		let playButton = new GUI.MeshButton3D(text, "playButton");
		playButton.pointerEnterAnimation = () => {
			(text.material as BABYLON.StandardMaterial).emissiveColor =
				BABYLON.Color3.Teal();
		};
		playButton.pointerOutAnimation = () => {
			(text.material as BABYLON.StandardMaterial).emissiveColor =
				BABYLON.Color3.White();
		};
		playButton.onPointerClickObservable.add(() => {
			if (this._inSettingsMenu) return;
			if (this._gameType == EGameType.PVPREMOTE)
				this._playerArrow.setEnabled(false);
			this._hideMenu(this._startMenuPanel);
			this._playCallback?.();
		});
		return playButton;
	}

	private _createNextGameButton(scene: BABYLON.Scene): GUI.MeshButton3D {
		// Create text mesh
		let text: BABYLON.Mesh = BABYLON.MeshBuilder.CreateText(
			"nextGame",
			"NEXT GAME",
			this._fontData,
			{
				size: 6,
				resolution: 64,
				depth: 2,
			},
			scene,
			earcut,
		)!;
		text.material = this._material.clone("nextMat");
		this._hl.addMesh(text, BABYLON.Color3.Teal());
		text.setEnabled(false);

		// Create 3D button
		let nextButton = new GUI.MeshButton3D(text, "playButton");
		nextButton.pointerEnterAnimation = () => {
			(text.material as BABYLON.StandardMaterial).emissiveColor =
				BABYLON.Color3.Teal();
		};
		nextButton.pointerOutAnimation = () => {
			(text.material as BABYLON.StandardMaterial).emissiveColor =
				BABYLON.Color3.White();
		};
		nextButton.onPointerClickObservable.add(() => {
			this._nextGameCallback?.();
		});
		return nextButton;
	}

	private async _createRestartButton(
		scene: BABYLON.Scene,
	): Promise<GUI.MeshButton3D> {
		const mesh: BABYLON.Mesh = (
			await BABYLON.ImportMeshAsync(
				"../src/game/assets/restart.glb",
				scene,
			)
		).meshes[0].getChildMeshes()[0] as BABYLON.Mesh;
		mesh.scaling = new BABYLON.Vector3(12, 12, 12);
		mesh.material = this._material.clone("restartMat");
		mesh.rotation = new BABYLON.Vector3(0, -Math.PI / 2, 0);
		this._hl.addMesh(mesh, BABYLON.Color3.Teal());
		mesh.setEnabled(false);

		let restartButton = new GUI.MeshButton3D(mesh, "restartButton");
		restartButton.pointerEnterAnimation = () => {
			(mesh.material as BABYLON.StandardMaterial).emissiveColor =
				BABYLON.Color3.Teal();
		};
		restartButton.pointerOutAnimation = () => {
			(mesh.material as BABYLON.StandardMaterial).emissiveColor =
				BABYLON.Color3.White();
		};
		restartButton.onPointerClickObservable.add(() => {
			if (this._inSettingsMenu) return;
			this._hideMenu(this._endMenuPanel);
			this._restartCallback?.();
		});
		return restartButton;
	}

	private async _createSettingsButton(
		scene: BABYLON.Scene,
	): Promise<GUI.MeshButton3D> {
		const mesh: BABYLON.Mesh = (
			await BABYLON.ImportMeshAsync(
				"../src/game/assets/settings.glb",
				scene,
			)
		).meshes[0].getChildMeshes()[0] as BABYLON.Mesh;
		mesh.scaling = new BABYLON.Vector3(1, 8, 8);
		mesh.material = this._material.clone("restartMat");
		mesh.rotation = new BABYLON.Vector3(0, -Math.PI / 2, 0);
		this._hl.addMesh(mesh, BABYLON.Color3.Teal());
		mesh.setEnabled(false);

		let settingsButton = new GUI.MeshButton3D(mesh, "settingsButton");
		settingsButton.pointerEnterAnimation = () => {
			(mesh.material as BABYLON.StandardMaterial).emissiveColor =
				BABYLON.Color3.Teal();
		};
		settingsButton.pointerOutAnimation = () => {
			(mesh.material as BABYLON.StandardMaterial).emissiveColor =
				BABYLON.Color3.White();
		};
		settingsButton.onPointerClickObservable.add(() => {
			if (this._inSettingsMenu) return;
			this._inSettingsMenu = true;
			this.selector.open();
		});
		return settingsButton;
	}

	private _createWinMessage(
		scene: BABYLON.Scene,
		winnerId: number,
	): GUI.MeshButton3D {
		let text: BABYLON.Mesh = BABYLON.MeshBuilder.CreateText(
			"winMessageMesh",
			"Player " + winnerId.toString() + " won !",
			this._fontData,
			{
				size: 6,
				resolution: 64,
				depth: 3,
			},
			scene,
			earcut,
		)!;
		text.material = this._material;
		this._hl.addMesh(text, BABYLON.Color3.Teal());

		let textFakeButton = new GUI.MeshButton3D(text, "winMessage");

		// Remove basic animations
		textFakeButton.pointerEnterAnimation = () => {};
		textFakeButton.pointerOutAnimation = () => {};
		textFakeButton.pointerUpAnimation = () => {};
		textFakeButton.pointerDownAnimation = () => {};
		return textFakeButton;
	}
}
