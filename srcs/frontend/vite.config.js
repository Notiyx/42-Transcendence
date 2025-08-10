import { defineConfig } from "vite";
import fs from "fs";

import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig({
	appType: "spa",
	server: {
		https: {
			key: fs.readFileSync("/run/certs/key_https.pem"),
			cert: fs.readFileSync("/run/certs/cert_https.pem"),
		},
		host: true,
		port: 3000,

		proxy: {
			"/ws/chat": {
				target: "https://0.0.0.0:8000/",
				ws: true,
				secure: false,
				changeOrigin: true,
			},
		},
	},
	plugins: [basicSsl()],
	// exposition of env variables ! DO NOT TOUCH !
	define: {
		"import.meta.env.BASE_URL": JSON.stringify(process.env.BASE_URL),
		"import.meta.env.WEBSOCKET_PORT": JSON.stringify(
			process.env.WEBSOCKET_PORT,
		),
		"import.meta.env.WEBSOCKET_ENDPOINT": JSON.stringify(
			process.env.WEBSOCKET_ENDPOINT,
		),
	},
});
