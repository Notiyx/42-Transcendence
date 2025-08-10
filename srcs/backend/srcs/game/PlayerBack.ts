import * as BABYLON from "@babylonjs/core";
import PaddleBack from "./PaddleBack.js";
import GoalBack from "./GoalBack.js";
import { GameSettings } from "./GameSettings.js";

export default class PlayerBack {
	userId: string;
	id: number;
	side: number;
	paddle: PaddleBack;
	goal: GoalBack;
	score: number;
	private _settings: GameSettings;

	constructor(
		scene: BABYLON.Scene,
		id: number,
		settings: GameSettings,
	) {
		this.userId = "";
		this.id = id;
		this.side = id == 1 ? -1 : 1;
		this.score = 0;
		this._settings = settings;

		let basePosition: BABYLON.Vector3 = new BABYLON.Vector3(
			0,
			0,
			(this.side * settings.terrain.length) / 2,
		);

		this.paddle = new PaddleBack(
			basePosition.add(
				new BABYLON.Vector3(
					0,
					1,
					-settings.dev.paddle.distanceFromGoal * this.side,
				),
			),
			"paddle" + id.toString(),
			scene,
			this._settings,
		);

		this.goal = new GoalBack(
			scene,
			basePosition.add(new BABYLON.Vector3(0, 0.5, 0.5 * this.side)),
			"goal" + id.toString(),
			this._settings,
		);
	}

	public scoreGoal() {
		this.score++;
	}

	public setPlayerId(userId: string) { this.userId = userId }
}
