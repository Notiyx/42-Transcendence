import fs from "fs";
import path from "path";
import * as BABYLON from "@babylonjs/core";
import BallBack from "./BallBack.js";
import TerrainBack from "./TerrainBack.js";
import PlayerBack from "./PlayerBack.js";
import { isInCollision } from "./utils.js";
import { GameDTO } from "../classes/GameDTO.js";
import { GameSettings } from "./GameSettings.js";

enum EPowerupType {
	PVPLOCAL,
	PVAILOCAL,
	PVPREMOTE,
}

type PowerupData = {
	position: number[];
	type: EPowerupType;
};

class Powerup {
	private _node: BABYLON.TransformNode;
	private _type: EPowerupType;
	private _settings: GameSettings;

	constructor(
		type: EPowerupType,
		settings: GameSettings,
		scene: BABYLON.Scene,
	) {
		this._type = type;
		this._settings = settings;
		this._node = this._spawn(scene);
	}

	public getData(): PowerupData {
		let data: PowerupData = { position: [], type: this._type };
		data.position[0] = this._node.position.x;
		data.position[0] = this._node.position.x;
		data.position[0] = this._node.position.x;
		return data;
	}

	public apply(): void {}

	private _accelerate(ball: BallBack) {}

	private _spawn(scene: BABYLON.Scene): BABYLON.TransformNode {
		let node = new BABYLON.TransformNode("", scene);
		node.position = new BABYLON.Vector3(
			((2 * Math.random() - 1) * this._settings.terrain.width) / 2,
			2,
			((2 * Math.random() - 1) * this._settings.terrain.length) / 8,
		);
		return node;
	}
}

export { Powerup };
export type { EPowerupType, PowerupData };
