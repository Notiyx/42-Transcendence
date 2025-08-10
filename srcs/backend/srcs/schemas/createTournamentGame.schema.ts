type createTournamentGameSchemaBodyType = {
	player1Id: string;
};

const createTournamentGameSchemaBody = {
	player1Id: { type: "string", minLength: 1 },
};

const createTournamentGameSchema = {
	type: "object",
	required: ["player1Id"],
	properties: createTournamentGameSchemaBody,
};

export { createTournamentGameSchema, createTournamentGameSchemaBodyType };
