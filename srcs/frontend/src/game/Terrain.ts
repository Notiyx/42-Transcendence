import * as BABYLON from "@babylonjs/core";
import { getColor, createNeonMaterial } from "./utils";
import type { GameSettings } from "./GameSettings";
import type { GraphicsSettings } from "./GraphicsSettings";

export default class Terrain {
	material: BABYLON.StandardMaterial;
	borderMesh: BABYLON.Mesh;
	groundMesh: BABYLON.GroundMesh;
	centerHighlight: BABYLON.Mesh;
	settings: GameSettings;
	graphicsSettings: GraphicsSettings;

	constructor(
		scene: BABYLON.Scene,
		hl: BABYLON.HighlightLayer,
		settings: GameSettings,
		graphicsSettings: GraphicsSettings,
	) {
		this.settings = settings;
		this.graphicsSettings = graphicsSettings;
		this.material = new BABYLON.StandardMaterial("terrainMat", scene);
		this.material.roughness = 0;
		this.material.diffuseColor = getColor(this.graphicsSettings.terrain);
		this.material.specularColor = BABYLON.Color3.Black();
		this.borderMesh = this.createBorderMesh(scene, this.material);
		this.groundMesh = this.createGroundMesh(scene, this.material);
		this.centerHighlight = this.createCenterHighlight(scene, hl);
	}

	private createCenterHighlight(
		scene: BABYLON.Scene,
		hl: BABYLON.HighlightLayer,
	): BABYLON.Mesh {
		let textureHeight = 20 * 50;
		let textureWidth = this.settings.terrain.width * 50;
		let texture: BABYLON.DynamicTexture = new BABYLON.DynamicTexture(
			"centerTexture",
			{ height: textureHeight, width: textureWidth },
		);
		let mesh = BABYLON.MeshBuilder.CreateGround(
			"centerMesh",
			{ height: 20, width: this.settings.terrain.width },
			scene,
		);
		let material = createNeonMaterial(
			scene,
			BABYLON.Color3.White(),
			"neonWhite",
		);
		material.diffuseTexture = texture;
		material.diffuseTexture.hasAlpha = true;
		mesh.position = new BABYLON.Vector3(0, 0.1, 0);
		mesh.material = material;

		let ctx = texture.getContext();
		// Clear with transparent background
		ctx.clearRect(0, 0, textureWidth, textureHeight);
		ctx.globalAlpha = 0; // ensure transparent
		ctx.fillStyle = "rgba(0, 0, 0, 0)";
		ctx.fillRect(0, 0, textureWidth, textureHeight);

		ctx.globalAlpha = 1.0;
		ctx.strokeStyle = "white";
		ctx.lineWidth = 75;
		let circleRadius = 7.5 * 50;

		// Left segment
		ctx.beginPath();
		ctx.moveTo(0, textureHeight / 2);
		ctx.lineTo(textureWidth / 2 - circleRadius, textureHeight / 2);
		ctx.stroke();

		// Right segment
		ctx.beginPath();
		ctx.moveTo(textureWidth / 2 + circleRadius, textureHeight / 2);
		ctx.lineTo(textureWidth, textureHeight / 2);
		ctx.stroke();

		// Circle
		ctx.beginPath();
		ctx.arc(
			textureWidth / 2,
			textureHeight / 2,
			circleRadius,
			0,
			2 * Math.PI,
		);
		ctx.stroke();

		texture.update();

		hl.addMesh(mesh, getColor(this.graphicsSettings.terrainHighlight));
		return mesh;
	}

	private createBorderMesh(
		scene: BABYLON.Scene,
		material: BABYLON.StandardMaterial,
	): BABYLON.Mesh {
		let borderMeshes: BABYLON.Mesh[] = new Array(2);
		borderMeshes[0] = BABYLON.MeshBuilder.CreateBox(
			"border0",
			{
				width: 1,
				height: 2,
				depth: this.settings.terrain.length + 2,
			},
			scene,
		);
		borderMeshes[0].position = new BABYLON.Vector3(
			-this.settings.terrain.width / 2 - 0.5,
			1,
			0,
		);
		borderMeshes[1] = BABYLON.MeshBuilder.CreateBox(
			"border1",
			{
				width: 1,
				height: 2,
				depth: this.settings.terrain.length + 2,
			},
			scene,
		);
		borderMeshes[1].position = new BABYLON.Vector3(
			this.settings.terrain.width / 2 + 0.5,
			1,
			0,
		);

		let border: BABYLON.Mesh = BABYLON.Mesh.MergeMeshes(borderMeshes)!;
		border.material = material;
		return border;
	}

	private createGroundMesh(
		scene: BABYLON.Scene,
		material: BABYLON.StandardMaterial,
	): BABYLON.GroundMesh {
		let groundMesh = BABYLON.MeshBuilder.CreateGround(
			"ground",
			{
				width: this.settings.terrain.width,
				height: this.settings.terrain.length,
			},
			scene,
		);
		groundMesh.material = material;
		("");
		return groundMesh;
	}
}
