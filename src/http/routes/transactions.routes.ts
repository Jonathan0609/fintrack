import type { FastifyInstance } from "fastify";
import type { TransactionController } from "../../controllers/index.ts";
import { authenticate } from "../middlewares/authenticate.ts";

export function transactionRoutes(
	app: FastifyInstance,
	ctrl: TransactionController,
) {
	app.addHook("preHandler", authenticate);

	app.get("/transactions", ctrl.list);
	app.get("/transactions/summary", ctrl.summary);
	app.get("/transactions/:id", ctrl.getOne);
	app.post("/transactions", ctrl.create);
	app.put("/transactions/:id", ctrl.update);
	app.patch("/transactions/:id/pay", ctrl.markAsPaid);
	app.delete("/transactions/:id", ctrl.remove);
}
