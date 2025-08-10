import * as BABYLON from "@babylonjs/core";
import * as GUI from "@babylonjs/gui";
import Paddle from "./Paddle";
import Goal from "./Goal";
import { createNeonMaterial } from "./utils";
import type { GameSettings } from "./GameSettings";
import type { GraphicsSettings } from "./GraphicsSettings";

export default class Player {
	userId: string;
	id: number;
	side: number;
	color: BABYLON.Color3;
	paddle: Paddle;
	goal: Goal;
	score: number;
	scoreDisplay: GUI.TextBlock;
	scoreMesh!: BABYLON.GroundMesh;
	settings: GameSettings;
	graphicsSettings: GraphicsSettings;
	scoreTexture!: GUI.AdvancedDynamicTexture;

	constructor(
		scene: BABYLON.Scene,
		userId: string,
		id: number,
		color: BABYLON.Color3,
		material: BABYLON.StandardMaterial,
		hl: BABYLON.HighlightLayer,
		keys: [string, string],
		settings: GameSettings,
		graphicsSettings: GraphicsSettings,
	) {
		this.id = id;
		this.userId = userId;
		this.color = color;
		this.side = id == 1 ? -1 : 1;
		this.score = 0;
		this.settings = settings;
		this.graphicsSettings = graphicsSettings;

		let basePosition: BABYLON.Vector3 = new BABYLON.Vector3(
			0,
			0,
			(this.side * settings.terrain.length) / 2,
		);

		this.paddle = new Paddle(
			basePosition.add(
				new BABYLON.Vector3(
					0,
					1,
					-settings.dev.paddle.distanceFromGoal * this.side,
				),
			),
			material,
			"paddle" + id.toString(),
			scene,
			hl,
			color,
			keys,
			settings,
		);

		this.goal = new Goal(
			scene,
			material,
			hl,
			color,
			basePosition.add(new BABYLON.Vector3(0, 0.5, 0.5 * this.side)),
			"goal" + id.toString(),
			settings,
		);

		this.scoreDisplay = this._createScoreDisplay(
			scene,
			basePosition.add(
				new BABYLON.Vector3(
					0,
					1,
					(-settings.terrain.length / 3.5) * this.side,
				),
			),
			hl,
			this.color,
			this.score,
			this.id,
		);
	}

	public activateControls(scene: BABYLON.Scene, gameId: string) {
		this.paddle.activateControls(scene, gameId, this);
	}

	public deactivateControls(scene: BABYLON.Scene) {
		this.paddle.deactivateControls(scene);
	}

	private _createScoreDisplay(
		scene: BABYLON.Scene,
		position: BABYLON.Vector3,
		hl: BABYLON.HighlightLayer,
		hl_color: BABYLON.Color3,
		score: number,
		id: number,
	): GUI.TextBlock {
		let material = createNeonMaterial(
			scene,
			BABYLON.Color3.White(),
			"scoreMat",
		);

		this.scoreMesh = BABYLON.MeshBuilder.CreateGround(
			"score" + id.toString(),
			{ width: 20, height: 20 },
			scene,
		);
		this.scoreMesh.position = position;

		this.scoreTexture = GUI.AdvancedDynamicTexture.CreateForMesh(
			this.scoreMesh,
			256,
			256,
		);
		this.scoreTexture.uOffset = 0;

		let textblock = new GUI.TextBlock("score" + this.id, score.toString());
		textblock.rotation = -Math.PI / 2;
		textblock.fontSize = this.graphicsSettings.dev.scoreSize / 4;
		textblock.fontFamily = "Orbitron, sans-serif";
		textblock.color = "White";
		textblock.resizeToFit = false;
		this.scoreTexture.addControl(textblock);

		material.diffuseTexture = this.scoreTexture;
		this.scoreMesh.material = material;
		hl.addMesh(this.scoreMesh, hl_color);

		return textblock;
	}
}
