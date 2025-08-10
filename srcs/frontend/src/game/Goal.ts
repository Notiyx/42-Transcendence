import * as BABYLON from "@babylonjs/core";
import type { GameSettings } from "./GameSettings";

export default class Goal {
  mesh: BABYLON.Mesh;
  body: BABYLON.PhysicsBody;

	constructor(
		scene: BABYLON.Scene,
		material: BABYLON.StandardMaterial,
		hl: BABYLON.HighlightLayer,
		hl_color: BABYLON.Color3,
		position: BABYLON.Vector3,
		name: string,
		settings: GameSettings,
	) {
		this.mesh = BABYLON.MeshBuilder.CreateBox(
			name,
			{ width: settings.terrain.width, height: 1, depth: 1 },
			scene,
		);
		this.mesh.position = position;
		this.mesh.material = material;
		hl.addMesh(this.mesh, hl_color);
	}
}
