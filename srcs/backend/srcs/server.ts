// Import the framework and instantiate it
import Fastify, { FastifyInstance } from "fastify";
import AutoLoad from "@fastify/autoload";
import cors from "@fastify/cors";
import { WebSocketServer } from "ws";
import { join } from "desm";
import { UserSQL } from "./classes/SQL/UserSQL.js";
import { SQLService } from "./classes/SQL/A_SQL.js";
import { testContactSQL } from "./classes/SQL/ContactSQL.js";
import { testFriendRequestSQL } from "./classes/SQL/FriendRequestSQL.js";
import fastifyJwt from "@fastify/jwt";
import { webSocketRegister } from "./websockets/register.js";
import fs from "node:fs";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";

export const fastifyInstance: FastifyInstance = Fastify({
	https: {
		key: fs.readFileSync("/run/certs/key_https.pem"),
		cert: fs.readFileSync("/run/certs/cert_https.pem"),
	},
});

// Documentation
const swaggerOptions = {
	swagger: {
		info: {
			title: "Transcendence API",
			description: "",
			version: "1.0",
		},
		host: "localhost:8000",
		schemes: ["http", "https"],
		consumes: ["application/json"],
		produces: ["application/json"],
	},
};

const swaggerUIOptions = {
	routePrefix: "/docs",
	exposeRoute: true,
};

await fastifyInstance.register(fastifySwagger, swaggerOptions);
await fastifyInstance.register(fastifySwaggerUi, swaggerUIOptions);

await fastifyInstance.register(cors, {
	origin: "*",
});

await fastifyInstance.register(fastifyJwt, {
	secret: process.env.JWT_SECRET || "testclefdefoult",
	sign: {
		expiresIn: "30d",
	},
});

// Loads every routes
await fastifyInstance.register(AutoLoad, {
	dir: join(import.meta.url, "routes"),
	dirNameRoutePrefix: false,
	options: { prefix: "/api" },
});

fastifyInstance.addHook("preHandler", async (request, reply) => {
	const url = request.raw.url;
	if (
		url &&
		(url.startsWith("/api/loginUser") ||
			url.startsWith("/api/createUser") ||
			url.startsWith("/api/2faVerify") ||
			url.startsWith("/api/loginWithGoogle") ||
			url.startsWith("/api/createWithGoogle") ||
			url.startsWith("/api/getUserByUsername"))
	) {
		return;
	}
	try {
		await request.jwtVerify();
	} catch (err) {
		return reply.code(401).send({ message: "Unauthorized" });
	}
});

async function startDatabase() {
	try {
		await SQLService.getInstance().launchDatabase();
		await SQLService.getInstance().initializeTables();

		console.log("User SQL service initialized successfully");
		const userSQL = new UserSQL();
		const cachedUser = userSQL.getUserById("1");

		if (cachedUser) {
			console.log(
				"Utilisateur 'admin' trouvé (via getUserById) avec le nom d'utilisateur:",
				cachedUser.username,
			);
		}
		// await testDatabase();
		await testFriendRequestSQL();
		await testContactSQL();
	} catch (error) {
		console.error("Error during database initialization:", error);
	}
}

export const wss = new WebSocketServer({ noServer: true });

try {
	await startDatabase();
	// start websockets
	await webSocketRegister(fastifyInstance);

	await fastifyInstance.listen({ host: "0.0.0.0", port: 8000 });

	console.log("Server started on port 8000");
} catch (err) {
	console.error("Startup error:", err);
}
