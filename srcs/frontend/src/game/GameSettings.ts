type GameSettingsData = {
	paddle: {
		maxSpeed: number;
		acceleration: number;
		ballAcceleration: number;
		damping: number;
		restitution: number;
		size: number;
	};
	ball: {
		startSpeed: number;
		speedIncrement: number;
		size: number;
	};
	terrain: {
		width: number;
		length: number;
	};
	rules: {
		scoreToWin: number;
	};
	dev: {
		ball: {
			maxReboundAngle: number;
			startMaxAngle: number;
		};
		paddle: {
			distanceFromGoal: number;
		};
		startDelay: number;
	};
};

class GameSettings implements GameSettingsData {
	paddle!: {
		maxSpeed: number;
		acceleration: number;
		ballAcceleration: number;
		damping: number;
		restitution: number;
		size: number;
	};
	ball!: {
		startSpeed: number;
		speedIncrement: number;
		size: number;
	};
	terrain!: {
		width: number;
		length: number;
	};
	rules!: {
		scoreToWin: number;
	};
	dev!: {
		ball: {
			maxReboundAngle: number;
			startMaxAngle: number;
		};
		paddle: {
			distanceFromGoal: number;
		};
		startDelay: number;
	};

	constructor(data: GameSettingsData) {
		Object.assign(this, data);
	}

	public toJson() {
		return {
			paddle: {
				maxSpeed: this.paddle.maxSpeed,
				acceleration: this.paddle.acceleration,
				ballAcceleration: this.paddle.ballAcceleration,
				damping: this.paddle.damping,
				restitution: this.paddle.restitution,
				size: this.paddle.size,
			},
			ball: {
				startSpeed: this.ball.startSpeed,
				speedIncrement: this.ball.speedIncrement,
				size: this.ball.size,
			},
			terrain: {
				width: this.terrain.width,
				length: this.terrain.length,
			},
			rules: {
				scoreToWin: this.rules.scoreToWin,
			},
			dev: {
				ball: {
					maxReboundAngle: this.dev.ball.maxReboundAngle,
					startMaxAngle: this.dev.ball.startMaxAngle,
				},
				paddle: {
					distanceFromGoal: this.dev.paddle.distanceFromGoal,
				},
				startDelay: this.dev.startDelay,
			},
		};
	}
}

export { GameSettings };
export type { GameSettingsData };
