import type { FastifyInstance } from "fastify";
import type { CategoryController } from "../../controllers/index.ts";
import { authenticate } from "../middlewares/authenticate.ts";

export function categoryRoutes(app: FastifyInstance, ctrl: CategoryController) {
	app.addHook("preHandler", authenticate);

	app.get("/categories", ctrl.list);
	app.post("/categories", ctrl.create);
	app.put("/categories/:id", ctrl.update);
	app.delete("/categories/:id", ctrl.remove);
}
