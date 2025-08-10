type createLocalGameSchemaBodyType = {
	player1Id: string;
};

const createLocalGameSchemaBody = {
	player1Id: { type: "string", minLength: 1 },
};

const createLocalGameSchema = {
	$id: "createLocalGameSchema",
	type: "object",
	required: ["player1Id"],
	properties: createLocalGameSchemaBody,
};

export { createLocalGameSchema, createLocalGameSchemaBodyType };
