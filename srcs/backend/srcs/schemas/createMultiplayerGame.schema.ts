type createMultiplayerGameSchemaBodyType = {
	playerId: string;
};

const createMultiplayerGameSchemaBody = {
	playerId: { type: "string", minLength: 1 },
};

const createMultiplayerGameSchema = {
	type: "object",
	required: ["playerId"],
	properties: createMultiplayerGameSchemaBody,
};

export { createMultiplayerGameSchema, createMultiplayerGameSchemaBodyType };
