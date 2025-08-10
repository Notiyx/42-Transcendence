import * as BABYLON from "@babylonjs/core";
import { GameSettings } from "./GameSettings";

export default class TerrainBack {
	private _borderBody: BABYLON.PhysicsBody;
	private _borderNode: BABYLON.TransformNode;
	private _groundNode: BABYLON.TransformNode;
	private _groundBody: BABYLON.PhysicsBody;
	private _settings: GameSettings;

	constructor(scene: BABYLON.Scene, settings: GameSettings) {
		this._settings = settings;
		this._borderNode = new BABYLON.TransformNode("border", scene);
		this._borderBody = this.createBorderBody(scene);
		this._groundNode = new BABYLON.TransformNode("ground", scene);
		this._groundNode.position = new BABYLON.Vector3(0, -0.5, 0);
		this._groundBody = this.createGroundBody(scene);
	}

	private createBorderBody(scene: BABYLON.Scene): BABYLON.PhysicsBody {
		const borderShape: BABYLON.PhysicsShapeBox =
			new BABYLON.PhysicsShapeBox(
				BABYLON.Vector3.Zero(),
				new BABYLON.Quaternion(0, 0, 0, 1),
				new BABYLON.Vector3(
					1,
					this._settings.ball.size,
					this._settings.terrain.length + 2,
				),
				scene,
			);
		borderShape.material = {
			friction: 0,
			restitution: 1,
		};

		const fullBorderShape: BABYLON.PhysicsShapeContainer =
			new BABYLON.PhysicsShapeContainer(scene);

		fullBorderShape.addChild(
			borderShape,
			new BABYLON.Vector3(
				-this._settings.terrain.width / 2 - 0.5,
				this._settings.ball.size / 2,
				0,
			),
		);
		fullBorderShape.addChild(
			borderShape,
			new BABYLON.Vector3(
				this._settings.terrain.width / 2 + 0.5,
				this._settings.ball.size / 2,
				0,
			),
		);

		const borderBody: BABYLON.PhysicsBody = new BABYLON.PhysicsBody(
			this._borderNode,
			BABYLON.PhysicsMotionType.STATIC,
			false,
			scene,
		);
		borderBody.shape = fullBorderShape;

		return borderBody;
	}

	private createGroundBody(scene: BABYLON.Scene): BABYLON.PhysicsBody {
		const groundShape: BABYLON.PhysicsShapeBox =
			new BABYLON.PhysicsShapeBox(
				BABYLON.Vector3.Zero(),
				new BABYLON.Quaternion(0, 0, 0, 1),
				new BABYLON.Vector3(
					this._settings.terrain.width + 2,
					1,
					this._settings.terrain.length + 2,
				),
				scene,
			);

		const groundBody: BABYLON.PhysicsBody = new BABYLON.PhysicsBody(
			this._groundNode,
			BABYLON.PhysicsMotionType.STATIC,
			false,
			scene,
		);
		groundBody.shape = groundShape;
		return groundBody;
	}
}
