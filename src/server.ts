import fastifyCors from "@fastify/cors";
import fastifyJwt from "@fastify/jwt";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import fastify from "fastify";
import { buildContainer } from "./container/index.ts";
import { db } from "./db/index.ts";
import { AppError } from "./errors/AppError.ts";
import { accountRoutes } from "./http/routes/accounts.routes.ts";
import { authRoutes } from "./http/routes/auth.routes.ts";
import { categoryRoutes } from "./http/routes/categories.routes.ts";
import { transactionRoutes } from "./http/routes/transactions.routes.ts";

const app = fastify({
	logger: {
		level: process.env.LOG_LEVEL ?? "info",
		transport:
			process.env.NODE_ENV === "development"
				? { target: "pino-pretty", options: { colorize: true } }
				: undefined,
	},
});

await app.register(fastifyCors, {
	origin: process.env.CORS_ORIGIN ?? "*",
	credentials: true,
});

await app.register(fastifyJwt, {
	secret:
		process.env.JWT_SECRET ?? "fintrack-super-secret-change-in-production",
});

await app.register(fastifySwagger, {
	openapi: {
		openapi: "3.0.0",
		info: {
			title: "FinTrack API",
			description: "API de controle financeiro",
			version: "1.0.0",
		},
		components: {
			securitySchemes: {
				bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
			},
		},
		security: [{ bearerAuth: [] }],
	},
});

await app.register(fastifySwaggerUi, {
	routePrefix: "/docs",
	uiConfig: { docExpansion: "list" },
});

const container = buildContainer(db, app);

app.register(
	async (api) => {
		authRoutes(api, container.authController);
		accountRoutes(api, container.accountController);
		categoryRoutes(api, container.categoryController);
		transactionRoutes(api, container.transactionController);
	},
	{ prefix: "/api" },
);

// ─── Health ───────────────────────────────────────────────────────────────────

app.get("/health", async () => ({
	status: "ok",
	timestamp: new Date().toISOString(),
}));

// ─── Error Handler ────────────────────────────────────────────────────────────

app.setErrorHandler(
	(error: Error & { statusCode?: number }, _request, reply) => {
		if (error instanceof AppError) {
			return reply.code(error.statusCode).send({
				statusCode: error.statusCode,
				error: error.code,
				message: error.message,
			});
		}

		app.log.error(error);
		return reply.code(500).send({
			statusCode: 500,
			error: "INTERNAL_SERVER_ERROR",
			message: "Ocorreu um erro interno. Tente novamente mais tarde.",
		});
	},
);

// ─── Start ────────────────────────────────────────────────────────────────────

const PORT = Number(process.env.PORT ?? 3333);
const HOST = process.env.HOST ?? "0.0.0.0";

try {
	await app.listen({ port: PORT, host: HOST });
	console.log(`\n🚀 FinTrack API rodando em http://localhost:${PORT}`);
	console.log(`📚 Swagger UI em http://localhost:${PORT}/docs\n`);
} catch (err) {
	app.log.error(err);
	process.exit(1);
}
