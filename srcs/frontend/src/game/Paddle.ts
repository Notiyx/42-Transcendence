import "@babylonjs/core/Debug/debugLayer";
import "@babylonjs/loaders/glTF";
import * as BABYLON from "@babylonjs/core";
import ft_api from "../components/ft_axios";
import type Player from "./Player";
import type { GameSettings } from "./GameSettings";

export default class Paddle {
	mesh: BABYLON.Mesh;
	keys: [string, string];
	keysState: [boolean, boolean];
	private _movementObserver!: BABYLON.Observer<BABYLON.KeyboardInfo>;

	public constructor(
		position: BABYLON.Vector3,
		material: BABYLON.StandardMaterial,
		name: string,
		scene: BABYLON.Scene,
		hl: BABYLON.HighlightLayer,
		hl_color: BABYLON.Color3,
		keys: [string, string],
		settings: GameSettings,
	) {
		// Init keys
		this.keys = keys;
		this.keysState = [false, false];

		// Setup mesh and material
		this.mesh = BABYLON.MeshBuilder.CreateBox(
			name,
			{ width: settings.paddle.size, height: 2, depth: 1 },
			scene,
		);
		this.mesh.position = position;
		this.mesh.material = material;
		hl.addMesh(this.mesh, hl_color);
	}

	public activateControls(
		scene: BABYLON.Scene,
		gameId: string,
		player: Player,
	) {
		this.keysState = [false, false];
		// Setup actions for player control
		this._movementObserver = scene.onKeyboardObservable.add((e) => {
			this._changeKeysState(e.event.key, e.type, gameId, player);
		});
	}

	public deactivateControls(scene: BABYLON.Scene) {
		this.keysState = [false, false];
		scene.onKeyboardObservable.remove(this._movementObserver);
	}

	private _changeKeysState(
		key: string,
		type: BABYLON.KeyboardEventTypes,
		gameId: string,
		player: Player,
	) {
		if (type == BABYLON.KeyboardEventTypes.KEYDOWN) {
			this._changeKeyState(true, key, 0, gameId, player);
			this._changeKeyState(true, key, 1, gameId, player);
		}
		if (type == BABYLON.KeyboardEventTypes.KEYUP) {
			this._changeKeyState(false, key, 0, gameId, player);
			this._changeKeyState(false, key, 1, gameId, player);
		}
	}
	private _changeKeyState(
		state: boolean,
		key: string,
		keyId: number,
		gameId: string,
		player: Player,
	) {
		if (key === this.keys[keyId]) {
			if (this.keysState[keyId] === state) return;
			this.keysState[keyId] = state;
			ft_api.game.changeKeysState({
				gameId: gameId,
				userId: "",
				player: player.id,
				upKeyState: this.keysState[0],
				downKeyState: this.keysState[1],
			});
		}
	}
}
