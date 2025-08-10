type startGameSchemaBodyType = {
	gameId: string;
	userId: string;
};

const startGameSchemaBody = {
	gameId: { type: "string", minLength: 1 },
	userId: { type: "string", minLength: 1 },
};

const startGameSchema = {
	$id: "startGameSchema",
	type: "object",
	required: ["gameId", "userId"],
	properties: startGameSchemaBody,
};

export { startGameSchema, startGameSchemaBodyType };
