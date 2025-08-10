import * as BABYLON from "@babylonjs/core";
import type PaddleBack from "./PaddleBack.js";
import { GameSettings } from "./GameSettings.js";

export default class BallBack {
	private _node: BABYLON.TransformNode;
	private _body: BABYLON.PhysicsBody;
	private _shape: BABYLON.PhysicsShapeSphere;
	private _speed: number;
	private _settings: GameSettings;

	constructor(scene: BABYLON.Scene, settings: GameSettings) {
		this._settings = settings;

		// Setup transform node
		this._node = new BABYLON.TransformNode("ball", scene);
		this._node.position = new BABYLON.Vector3(
			0,
			this._settings.ball.size / 2,
			0,
		);

		// Setup shape for collisions
		this._shape = new BABYLON.PhysicsShapeSphere(
			BABYLON.Vector3.Zero(),
			this._settings.ball.size / 2,
			scene,
		);
		this._shape.material = {
			friction: 0,
			frictionCombine: BABYLON.PhysicsMaterialCombineMode.MINIMUM,
			restitution: 0,
			restitutionCombine: BABYLON.PhysicsMaterialCombineMode.MINIMUM,
		};

		// Setup body for physics
		this._body = new BABYLON.PhysicsBody(
			this._node,
			BABYLON.PhysicsMotionType.DYNAMIC,
			false,
			scene,
		);
		this._body.setMassProperties({ mass: 1 });
		this._body.setLinearDamping(0);
		this._body.shape = this._shape;
		this._body.setCollisionCallbackEnabled(true);
		this._body.disablePreStep = false;

		this._speed = this._settings.ball.startSpeed;
	}

	public reposition() {
		this._node.position = new BABYLON.Vector3(
			0,
			this._settings.ball.size / 2,
			0,
		);
		this._body.setLinearVelocity(BABYLON.Vector3.Zero());
	}

	public getPosition() {
		return this._node.position;
	}

	public getBody() {
		return this._body;
	}

	public async launch() {
		this.reposition();
		await new Promise((f) => {
			setTimeout(f, 1000 * this._settings.dev.startDelay);
		});
		this._speed = this._settings.ball.startSpeed;
		let direction = Math.random() <= 0.5 ? 1 : -1;
		let angle = BABYLON.Tools.ToRadians(
			Math.random() * this._settings.dev.ball.startMaxAngle,
		);
		this._body.setLinearVelocity(
			new BABYLON.Vector3(
				0,
				0,
				direction * this._speed,
			).applyRotationQuaternion(new BABYLON.Quaternion(0, angle, 0, 1)),
		);
	}

	private getReboundAngle(ball: BallBack, paddle: PaddleBack): number {
		let distance: number = ball.getPosition()._x - paddle.getPosition()._x;
		let alpha: number = (2 * distance) / this._settings.paddle.size;
		if (Math.abs(alpha) > 1) alpha = Math.sign(alpha);
		let angle = BABYLON.Tools.ToRadians(
			this._settings.dev.ball.maxReboundAngle * alpha,
		);
		return angle;
	}

	public setReboundVelocity(paddle: PaddleBack, direction: number) {
		this._speed += this._settings.ball.speedIncrement;
		this._body.setLinearVelocity(
			new BABYLON.Vector3(
				0,
				0,
				direction *
					(this._speed +
						this._settings.paddle.ballAcceleration *
							Math.abs(paddle.getBody().getLinearVelocity()._x)),
			).applyRotationQuaternion(
				new BABYLON.Quaternion(
					0,
					direction * this.getReboundAngle(this, paddle),
					0,
					1,
				).normalize(),
			),
		);
	}
}
