const updateSettingsSchema = {
	params: {
		type: "object",
		required: ["gameId"],
		properties: {
			gameId: { type: "string" },
		},
	},
	body: {
		type: "object",
		required: ["userId", "settings", "reload"],
		properties: {
			userId: { type: "string" },
			reload: { type: "boolean" },
			settings: {
				type: "object",
				required: ["paddle", "ball", "terrain", "rules", "dev"],
				properties: {
					paddle: {
						type: "object",
						required: [
							"maxSpeed",
							"acceleration",
							"ballAcceleration",
							"damping",
							"restitution",
							"size",
						],
						properties: {
							maxSpeed: { type: "number" },
							acceleration: { type: "number" },
							ballAcceleration: { type: "number" },
							damping: { type: "number" },
							restitution: { type: "number" },
							size: { type: "number" },
						},
					},
					ball: {
						type: "object",
						required: ["startSpeed", "speedIncrement", "size"],
						properties: {
							startSpeed: { type: "number" },
							speedIncrement: { type: "number" },
							size: { type: "number" },
						},
					},
					terrain: {
						type: "object",
						required: ["width", "length"],
						properties: {
							width: { type: "number" },
							length: { type: "number" },
						},
					},
					rules: {
						type: "object",
						required: ["scoreToWin"],
						properties: {
							scoreToWin: { type: "number" },
						},
					},
					dev: {
						type: "object",
						required: ["ball", "paddle", "startDelay"],
						properties: {
							ball: {
								type: "object",
								required: ["maxReboundAngle", "startMaxAngle"],
								properties: {
									maxReboundAngle: { type: "number" },
									startMaxAngle: { type: "number" },
								},
							},
							paddle: {
								type: "object",
								required: ["distanceFromGoal"],
								properties: {
									distanceFromGoal: { type: "number" },
								},
							},
							startDelay: { type: "number" },
						},
					},
				},
			},
		},
	},
};

export { updateSettingsSchema };
