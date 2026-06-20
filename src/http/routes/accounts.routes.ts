import type { FastifyInstance } from "fastify";
import type { AccountController } from "../../controllers/index.ts";
import { authenticate } from "../middlewares/authenticate.ts";

export function accountRoutes(app: FastifyInstance, ctrl: AccountController) {
	app.addHook("preHandler", authenticate);

	app.get("/accounts", ctrl.list);
	app.get("/accounts/:id", ctrl.getOne);
	app.post("/accounts", ctrl.create);
	app.put("/accounts/:id", ctrl.update);
	app.delete("/accounts/:id", ctrl.remove);
}
