import * as BABYLON from "@babylonjs/core";
import type { GameSettings } from "./GameSettings";
import type { GraphicsSettings } from "./GraphicsSettings";

export default class Ball {
	mesh: BABYLON.Mesh;
	speed: number;
	settings: GameSettings;

	constructor(
		material: BABYLON.StandardMaterial,
		name: string,
		scene: BABYLON.Scene,
		hl_color: BABYLON.Color3,
		settings: GameSettings,
		graphicsSettings: GraphicsSettings,
	) {
		this.settings = settings;
		const hl = new BABYLON.HighlightLayer("hl", scene);
		hl.blurHorizontalSize = graphicsSettings.dev.highlight;
		hl.blurVerticalSize = graphicsSettings.dev.highlight;

		// Setup mesh and material
		this.mesh = BABYLON.MeshBuilder.CreateSphere(
			name,
			{ diameter: settings.ball.size },
			scene,
		);
		this.mesh.position = new BABYLON.Vector3(0, settings.ball.size / 2, 0);
		this.mesh.material = material;
		hl.addMesh(this.mesh, hl_color);

		this.speed = settings.ball.startSpeed;
	}

	public reposition() {
		this.mesh.position = new BABYLON.Vector3(
			0,
			this.settings.ball.size / 2,
			0,
		);
	}
}
