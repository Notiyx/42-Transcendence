import * as BABYLON from "@babylonjs/core";
import { GameSettings } from "./GameSettings";

export default class PaddleBack {
	private _body: BABYLON.PhysicsBody;
	private _node: BABYLON.TransformNode;
	private _shape: BABYLON.PhysicsShapeBox;
	keysState: [boolean, boolean];
	private _settings: GameSettings;

	public constructor(
		position: BABYLON.Vector3,
		name: string,
		scene: BABYLON.Scene,
		settings: GameSettings,
	) {
		this._settings = settings;
		// Init keys
		this.keysState = [false, false];

		// Setup transform node
		this._node = new BABYLON.TransformNode(name, scene);
		this._node.position = position;

		// Setup shape for collisions
		this._shape = new BABYLON.PhysicsShapeBox(
			new BABYLON.Vector3(0, 1, 0),
			new BABYLON.Quaternion(0, 0, 0, 1),
			new BABYLON.Vector3(this._settings.paddle.size, 2, 1),
			scene,
		);
		this._shape.material = {
			friction: 0,
			restitution: this._settings.paddle.restitution,
			restitutionCombine: BABYLON.PhysicsMaterialCombineMode.MINIMUM,
		};

		// Setup body
		this._body = new BABYLON.PhysicsBody(
			this._node,
			BABYLON.PhysicsMotionType.DYNAMIC,
			false,
			scene,
		);
		this._body.setMassProperties({ mass: 1000 });
		this._body.setLinearDamping(this._settings.paddle.damping);
		this._body.shape = this._shape;
		this._body.setCollisionCallbackEnabled(true);
	}

	public _center() {
		this.keysState[0] = false;
		this.keysState[1] = false;
		this._body.disablePreStep = false;
		this._body.setLinearVelocity(BABYLON.Vector3.Zero());
		this._node.position = new BABYLON.Vector3(
			0,
			this._node.position._y,
			this._node.position._z,
		);
	}

	public getPosition() {
		return this._node.position;
	}

	public getBody() {
		return this._body;
	}

	public updateVelocity() {
		let velocity: number = this._body.getLinearVelocity()._x;
		if (this.keysState[0]) {
			velocity = Math.max(
				velocity - this._settings.paddle.acceleration,
				-this._settings.paddle.maxSpeed,
			);
		}
		if (this.keysState[1]) {
			velocity = Math.min(
				velocity + this._settings.paddle.acceleration,
				this._settings.paddle.maxSpeed,
			);
		}
		this._body.setLinearVelocity(new BABYLON.Vector3(velocity, 0, 0));
		this._body.setAngularVelocity(BABYLON.Vector3.Zero());
		this._node.position._y = 1;
		this._node.rotation = BABYLON.Vector3.Zero();
	}
}
