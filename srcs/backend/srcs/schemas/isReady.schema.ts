type isReadySchemaBodyType = {
	gameId: string;
};

const isReadySchemaBody = {
	gameId: { type: "string", minLength: 1 },
};

const isReadySchema = {
	$id: "isReadySchema",
	type: "object",
	required: ["gameId"],
	properties: isReadySchemaBody,
};

export { isReadySchema, isReadySchemaBodyType };
