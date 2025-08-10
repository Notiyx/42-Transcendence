type gameMovesSchemaBodyType = {
	gameId: string;
	userId: string;
	player: number;
	upKeyState: boolean;
	downKeyState: boolean;
};

const gameMovesSchemaBodyProperties = {
	gameId: { type: "string", minLength: 1 },
	userId: { type: "string", minLength: 0 },
	player: { type: "number", minimum: 1, maximum: 2 },
	upKeyState: { type: "boolean" },
	downKeyState: { type: "boolean" },
};

const gameMovesSchemaBody = {
	type: "object",
	required: ["gameId", "userId", "player", "upKeyState", "downKeyState"],
	properties: gameMovesSchemaBodyProperties,
};

export { gameMovesSchemaBody, gameMovesSchemaBodyType };
