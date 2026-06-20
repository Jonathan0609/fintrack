import type { FastifyInstance } from "fastify";
import type { AuthController } from "../../controllers/index.ts";
import { authenticate } from "../middlewares/authenticate.ts";

export function authRoutes(app: FastifyInstance, ctrl: AuthController) {
	app.post("/auth/register", ctrl.register);
	app.post("/auth/login", ctrl.login);
	app.post("/auth/refresh", ctrl.refresh);
	app.post("/auth/logout", { preHandler: authenticate }, ctrl.logout);
	app.get("/auth/me", { preHandler: authenticate }, ctrl.me);
}
