import * as BABYLON from "@babylonjs/core";
import { GameSettings } from "./GameSettings";

export default class GoalBack {
	private _node: BABYLON.TransformNode;
	private _body: BABYLON.PhysicsBody;
	private _settings: GameSettings;

	constructor(
		scene: BABYLON.Scene,
		position: BABYLON.Vector3,
		name: string,
		settings: GameSettings,
	) {
		this._settings = settings;
		this._node = new BABYLON.TransformNode(name, scene);
		this._node.position = position;
		this._body = this.createGoalBody(scene);
	}

	public getBody() {
		return this._body;
	}

	private createGoalBody(scene: BABYLON.Scene): BABYLON.PhysicsBody {
		let shape = new BABYLON.PhysicsShapeBox(
			BABYLON.Vector3.Zero(),
			new BABYLON.Quaternion(0, 0, 0, 1),
			new BABYLON.Vector3(
				this._settings.terrain.width,
				this._settings.ball.size,
				1,
			),
			scene,
		);
		shape.isTrigger = true;
		let body = new BABYLON.PhysicsBody(
			this._node,
			BABYLON.PhysicsMotionType.STATIC,
			false,
			scene,
		);
		body.shape = shape;

		return body;
	}
}
