import "@babylonjs/loaders";
import * as GUI from "@babylonjs/gui";
import type { GameSettings } from "./GameSettings";
import type { GraphicsSettings } from "./GraphicsSettings";
import ft_api from "../components/ft_axios";
import * as themes from "./themes.json";

class SettingsSelector {
	private _settings: GameSettings;
	private _graphicsSettings: GraphicsSettings;
	private _ui: GUI.AdvancedDynamicTexture;
	private _gameplaySelector: GUI.SelectionPanel;
	private _paddleBallSelector: GUI.SelectionPanel;
	private _customSelector1: GUI.SelectionPanel;
	private _customSelector2: GUI.SelectionPanel;
	private _customSelector3: GUI.SelectionPanel;
	private _themeSelector: GUI.SelectionPanel;
	private _applyButton: GUI.Button;
	private _cancelButton: GUI.Button;
	private _resetButton: GUI.Button;
	private _reloadScene: boolean;

	constructor(settings: GameSettings, graphicsSettings: GraphicsSettings) {
		this._settings = settings;
		this._graphicsSettings = graphicsSettings;
		this._reloadScene = false;
		this._ui = GUI.AdvancedDynamicTexture.CreateFullscreenUI("selectorUI");
		this._gameplaySelector = this._createGameplaySelector();
		this._paddleBallSelector = this._createPaddleBallSelector();
		this._customSelector1 = this._createCustomSelector();
		this._customSelector2 = this._createCustomSelector2();
		this._customSelector3 = this._createCustomSelector3();
		this._themeSelector = this._createThemeSelector();
		this._applyButton = this._createApplyButton();
		this._cancelButton = this._createBackButton();
		this._resetButton = this._createResetButton();
	}

	public open() {
		this._ui.addControl(this._gameplaySelector);
		this._ui.addControl(this._paddleBallSelector);
		this._ui.addControl(this._themeSelector);
		this._ui.addControl(this._applyButton);
		this._ui.addControl(this._cancelButton);
		this._ui.addControl(this._resetButton);
		if (this._graphicsSettings.theme == "custom") {
			this._ui.addControl(this._customSelector1);
			this._ui.addControl(this._customSelector2);
			this._ui.addControl(this._customSelector3);
		}
	}

	public close() {
		this._ui.removeControl(this._gameplaySelector);
		this._ui.removeControl(this._paddleBallSelector);
		this._ui.removeControl(this._themeSelector);
		this._ui.removeControl(this._customSelector1);
		this._ui.removeControl(this._customSelector2);
		this._ui.removeControl(this._customSelector3);
		this._ui.removeControl(this._applyButton);
		this._ui.removeControl(this._cancelButton);
		this._ui.removeControl(this._resetButton);
		this._closeCallback?.();
	}

	private _applyCallback?: (reload: boolean) => void;

	private _closeCallback?: () => void;

	public onUpdateSettings(callback: (reload: boolean) => void) {
		this._applyCallback = callback;
	}

	public onClose(callback: () => void) {
		this._closeCallback = callback;
	}

	private _applyTheme(theme: string) {
		this._graphicsSettings.ball = (themes as any)[theme].ball;
		this._graphicsSettings.player1 = (themes as any)[theme].player1;
		this._graphicsSettings.player2 = (themes as any)[theme].player2;
		this._graphicsSettings.terrain = (themes as any)[theme].terrain;
		this._graphicsSettings.terrainHighlight = (themes as any)[
			theme
		].terrainHighlight;
	}

	private _setSelectorStyle(selector: GUI.SelectionPanel, xPos: string) {
		selector.width = 0.15;
		selector.height = 0.8;
		selector.background = "#2B2B2B";
		selector.horizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
		selector.verticalAlignment = GUI.Control.VERTICAL_ALIGNMENT_TOP;
		selector.top = "5%";
		selector.left = xPos;
		selector.buttonColor = "#28C4C4";
		selector.color = "#0FF0F0";
		selector.labelColor = "white";
		selector.barColor = "#0FF0F0";
		selector.headerColor = "#0FF0F0";
		selector.alpha = 0.95;
		selector.cornerRadius = 4;
		selector.fontFamily = "Orbitron";
		selector.fontSize = 16;
		this._resizeControls(selector);
	}

	private _resizeControls(container: GUI.Container) {
		container.children.forEach((child) => {
			if (child instanceof GUI.StackPanel) {
				child.spacing = 0;
			}
			if (child instanceof GUI.TextBlock) {
				child.paddingTop = "0px";
				child.paddingBottom = "0px";
				child.height = "30px";
			}
			if (child instanceof GUI.Container) {
				child.paddingTop = "0px";
				child.paddingBottom = "0px";
				child.paddingLeft = "0px";
				child.paddingRight = "0px";
				this._resizeControls(child);
			}
			if (child instanceof GUI.Slider) {
				// child.barOffset = 0;
				// child.height = "10px";
			}
			if (child instanceof GUI.RadioButton) {
				child.height = "20px";
				child.width = "20px";
			}
		});
	}

	private _createPaddleBallSelector(): GUI.SelectionPanel {
		let selector = new GUI.SelectionPanel("selector");
		selector.addGroup(this._createBallGroup());
		selector.addGroup(this._createPaddleGroup());

		this._setSelectorStyle(selector, "-40%");

		return selector;
	}

	private _createGameplaySelector(): GUI.SelectionPanel {
		let selector = new GUI.SelectionPanel("selector");
		selector.addGroup(this._createScoreGroup());
		selector.addGroup(this._createTerrainGroup());

		this._setSelectorStyle(selector, "-24%");

		return selector;
	}

	private _createThemeSelector(): GUI.SelectionPanel {
		let selector = new GUI.SelectionPanel("selector");
		selector.addGroup(
			this._createThemeGroup(
				"Theme",
				(value) => {
					this._graphicsSettings.theme = value;
				},
				this._graphicsSettings.theme,
			),
		);

		this._setSelectorStyle(selector, "-8%");
		return selector;
	}

	private _createCustomSelector(): GUI.SelectionPanel {
		let selector = new GUI.SelectionPanel("selector");
		selector.addGroup(
			this._createColorGroup(
				"Terrain Color",
				(value) => {
					this._graphicsSettings.terrain = value;
				},
				this._graphicsSettings.terrain,
			),
		);
		selector.addGroup(
			this._createColorGroup(
				"Center Color",
				(value) => {
					this._graphicsSettings.terrainHighlight = value;
				},
				this._graphicsSettings.terrainHighlight,
			),
		);

		this._setSelectorStyle(selector, "8%");
		return selector;
	}

	private _createCustomSelector2(): GUI.SelectionPanel {
		let selector = new GUI.SelectionPanel("selector");
		selector.addGroup(
			this._createColorGroup(
				"Player 1 Color",
				(value) => {
					this._graphicsSettings.player1 = value;
				},
				this._graphicsSettings.player1,
			),
		);
		selector.addGroup(
			this._createColorGroup(
				"Player 2 Color",
				(value) => {
					this._graphicsSettings.player2 = value;
				},
				this._graphicsSettings.player2,
			),
		);

		this._setSelectorStyle(selector, "24%");
		return selector;
	}

	private _createCustomSelector3(): GUI.SelectionPanel {
		let selector = new GUI.SelectionPanel("selector");
		selector.addGroup(
			this._createColorGroup(
				"Ball Color",
				(value) => {
					this._graphicsSettings.ball = value;
				},
				this._graphicsSettings.ball,
			),
		);

		this._setSelectorStyle(selector, "40%");
		return selector;
	}

	private _indexToColor(index: number): string {
		switch (index) {
			case 0:
				return "white";
			case 1:
				return "black";
			case 2:
				return "red";
			case 3:
				return "teal";
			case 4:
				return "purple";
			case 5:
				return "orange";
			case 6:
				return "blue";
			case 7:
				return "yellow";
			case 8:
				return "green";
			case 9:
				return "magenta";
			case 10:
				return "random";

			default:
				return "white";
		}
	}

	private _indexToTheme(index: number): string {
		switch (index) {
			case 0:
				return "goodVSevil";
			case 1:
				return "retro";
			case 2:
				return "tron";
			case 3:
				return "bloodDragon";
			case 4:
				return "pingPong";
			case 5:
				return "deep";
			case 6:
				return "hellfire";
			case 7:
				return "mess";
			case 8:
				return "custom";

			default:
				return "goodVSevil";
		}
	}

	private _createThemeGroup(
		name: string,
		setValue: (value: string) => void,
		value: string,
	): GUI.SelectorGroup {
		const setTheme = (id: number) => {
			const themeName = this._indexToTheme(id);
			if (this._graphicsSettings.theme == themeName) return;
			setValue(themeName);
			if (themeName == "custom") {
				this._ui.addControl(this._customSelector1);
				this._ui.addControl(this._customSelector2);
				this._ui.addControl(this._customSelector3);
			} else {
				this._applyTheme(themeName);
				this._ui.removeControl(this._customSelector1);
				this._ui.removeControl(this._customSelector2);
				this._ui.removeControl(this._customSelector3);
			}
		};

		let colorGroup = new GUI.RadioGroup(name);
		colorGroup.addRadio("Good VS Evil", setTheme, value === "goodVSevil");
		colorGroup.addRadio("Retro", setTheme, value === "retro");
		colorGroup.addRadio("Tron", setTheme, value === "tron");
		colorGroup.addRadio("Blood Dragon", setTheme, value === "bloodDragon");
		colorGroup.addRadio("Ping Pong", setTheme, value === "pingPong");
		colorGroup.addRadio("Deep", setTheme, value === "deep");
		colorGroup.addRadio("Hellfire", setTheme, value === "hellfire");
		colorGroup.addRadio("Mess", setTheme, value === "mess");
		colorGroup.addRadio("Custom", setTheme, value === "custom");

		return colorGroup;
	}

	private _createColorGroup(
		name: string,
		setValue: (value: string) => void,
		value: string,
	): GUI.SelectorGroup {
		const setColor = (id: number) => {
			setValue(this._indexToColor(id));
		};

		let colorGroup = new GUI.RadioGroup(name);
		colorGroup.addRadio("White", setColor, value == "white");
		colorGroup.addRadio("Black", setColor, value == "black");
		colorGroup.addRadio("Red", setColor, value == "red");
		colorGroup.addRadio("Teal", setColor, value == "teal");
		colorGroup.addRadio("Purple", setColor, value == "purple");
		colorGroup.addRadio("Orange", setColor, value == "orange");
		colorGroup.addRadio("Blue", setColor, value == "blue");
		colorGroup.addRadio("Yellow", setColor, value == "yellow");
		colorGroup.addRadio("Green", setColor, value == "green");
		colorGroup.addRadio("Magenta", setColor, value == "magenta");
		colorGroup.addRadio("Random", setColor, value == "random");
		colorGroup.selectors.forEach((selectors) => {
			selectors.heightInPixels = 24;
		});

		return colorGroup;
	}

	private _createPaddleGroup(): GUI.SelectorGroup {
		let paddle = new GUI.SliderGroup("Paddle");
		paddle.addSlider(
			"Size",
			(size) => {
				this._settings.paddle.size = size;
				this._reloadScene = true;
			},
			"",
			2,
			this._settings.terrain.width / 2,
			this._settings.paddle.size,
		);
		paddle.addSlider(
			"Max speed",
			(speed) => {
				this._settings.paddle.maxSpeed = speed;
				this._reloadScene = true;
			},
			"",
			10,
			100,
			this._settings.paddle.maxSpeed,
		);
		paddle.addSlider(
			"Acceleration",
			(acc) => {
				this._settings.paddle.acceleration = acc;
				this._reloadScene = true;
			},
			"",
			1,
			10,
			this._settings.paddle.acceleration,
		);
		paddle.addSlider(
			"Damping",
			(damp) => {
				this._settings.paddle.damping = damp;
				this._reloadScene = true;
			},
			"",
			1,
			10,
			this._settings.paddle.damping,
		);
		paddle.addSlider(
			"Ball acceleration",
			(acc) => {
				this._settings.paddle.ballAcceleration = acc / 100;
				this._reloadScene = true;
			},
			"%",
			0,
			100,
			this._settings.paddle.ballAcceleration * 100,
		);
		paddle.addSlider(
			"Rebound",
			(reb) => {
				this._settings.paddle.restitution = reb / 100;
				this._reloadScene = true;
			},
			"%",
			0,
			100,
			this._settings.paddle.restitution * 100,
		);

		return paddle;
	}

	private _createBallGroup(): GUI.SelectorGroup {
		let ball = new GUI.SliderGroup("Ball");
		ball.addSlider(
			"Size",
			(size) => {
				this._settings.ball.size = size;
				this._reloadScene = true;
			},
			"",
			1,
			8,
			this._settings.ball.size,
		);
		ball.addSlider(
			"Start speed",
			(speed) => {
				this._settings.ball.startSpeed = speed;
				this._reloadScene = true;
			},
			"",
			10,
			100,
			this._settings.ball.startSpeed,
		);
		ball.addSlider(
			"Speed increment",
			(incr) => {
				this._settings.ball.speedIncrement = incr;
				this._reloadScene = true;
			},
			"",
			0,
			10,
			this._settings.ball.speedIncrement,
		);

		return ball;
	}

	private _createTerrainGroup(): GUI.SelectorGroup {
		let terrain = new GUI.SliderGroup("Terrain");
		terrain.addSlider(
			"Length",
			(length) => {
				this._settings.terrain.length = length;
				this._reloadScene = true;
			},
			"",
			80,
			200,
			this._settings.terrain.length,
		);
		terrain.addSlider(
			"Width",
			(width) => {
				this._settings.terrain.width = width;
				if (this._settings.paddle.size > width / 2)
					this._settings.paddle.size = width / 2;
				this._reloadScene = true;
			},
			"",
			40,
			100,
			this._settings.terrain.width,
		);

		return terrain;
	}

	private _createScoreGroup(): GUI.SelectorGroup {
		let score = new GUI.SliderGroup("Rules");
		score.addSlider(
			"Score To Win",
			(score) => {
				this._settings.rules.scoreToWin = Math.trunc(score);
				this._reloadScene = true;
			},
			"",
			1,
			20,
			this._settings.rules.scoreToWin,
		);
		return score;
	}

	private _createApplyButton(): GUI.Button {
		let button: GUI.Button = GUI.Button.CreateSimpleButton(
			"apply",
			"Apply",
		);
		button.height = 0.05;
		button.width = 0.07;
		button.verticalAlignment = GUI.Control.VERTICAL_ALIGNMENT_TOP;
		button.left = "8%";
		button.top = "87%";
		button.background = "teal";
		button.color = "white";
		button.alpha = 0.95;
		button.cornerRadius = 4;
		button.fontFamily = "Orbitron";
		button.fontSize = 20;
		button.onPointerClickObservable.add(() => {
			this.close();
			this._applyCallback?.(this._reloadScene);
			this._reloadScene = false;
		});
		return button;
	}

	private _createBackButton(): GUI.Button {
		let button: GUI.Button = GUI.Button.CreateSimpleButton("back", "Back");
		button.height = 0.05;
		button.width = 0.07;
		button.verticalAlignment = GUI.Control.VERTICAL_ALIGNMENT_TOP;
		button.left = "-8%";
		button.top = "87%";
		button.background = "#DC5555";
		button.color = "white";
		button.alpha = 0.95;
		button.cornerRadius = 4;
		button.fontFamily = "Orbitron";
		button.fontSize = 20;
		button.onPointerClickObservable.add(() => {
			this.close();
		});
		return button;
	}

	private _createResetButton(): GUI.Button {
		let button: GUI.Button = GUI.Button.CreateSimpleButton(
			"reset",
			"Reset",
		);
		button.height = 0.05;
		button.width = 0.07;
		button.verticalAlignment = GUI.Control.VERTICAL_ALIGNMENT_TOP;
		button.left = "0%";
		button.top = "87%";
		button.background = "#C0AC2D";
		button.color = "white";
		button.alpha = 0.95;
		button.cornerRadius = 4;
		button.fontFamily = "Orbitron";
		button.fontSize = 20;
		button.onPointerClickObservable.add(() => {
			this.close();
			ft_api.game.getDefaultGraphicsSettings().then((settings) => {
				this._graphicsSettings.ball = settings.ball;
				this._graphicsSettings.player1 = settings.player1;
				this._graphicsSettings.player2 = settings.player2;
				this._graphicsSettings.terrain = settings.terrain;
				this._graphicsSettings.terrainHighlight =
					settings.terrainHighlight;
				this._graphicsSettings.theme = settings.theme;
				ft_api.game.getDefaultSettings().then((settings) => {
					this._settings.ball = settings.ball;
					this._settings.paddle = settings.paddle;
					this._settings.terrain = settings.terrain;
					this._settings.rules = settings.rules;
					this._applyCallback?.(this._reloadScene);
					this._reloadScene = false;
				});
			});
		});
		return button;
	}
}

export { SettingsSelector };
