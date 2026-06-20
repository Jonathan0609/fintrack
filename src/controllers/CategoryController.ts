import type { FastifyReply, FastifyRequest } from "fastify";
import {
	createCategorySchema,
	idParamSchema,
	updateCategorySchema,
} from "../lib/schemas.ts";
import type { CategoryService } from "../services/index.ts";

export class CategoryController {
	constructor(private readonly categoryService: CategoryService) {}

	list = async (
		request: FastifyRequest<{ Querystring: { type?: string } }>,
		reply: FastifyReply,
	) => {
		const { sub } = request.user as { sub: string };
		const { type } = request.query;
		const validType =
			type === "income" || type === "expense" ? type : undefined;
		const categories = await this.categoryService.list(sub, validType);
		return reply.send({ categories });
	};

	create = async (request: FastifyRequest, reply: FastifyReply) => {
		const result = createCategorySchema.safeParse(request.body);
		if (!result.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "Dados inválidos",
				issues: result.error.flatten().fieldErrors,
			});
		}
		const { sub } = request.user as { sub: string };
		const category = await this.categoryService.create(sub, result.data);
		return reply.code(201).send({ category });
	};

	update = async (
		request: FastifyRequest<{ Params: { id: string } }>,
		reply: FastifyReply,
	) => {
		const paramResult = idParamSchema.safeParse(request.params);
		if (!paramResult.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "ID inválido",
			});
		}
		const result = updateCategorySchema.safeParse(request.body);
		if (!result.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "Dados inválidos",
				issues: result.error.flatten().fieldErrors,
			});
		}
		const { sub } = request.user as { sub: string };
		const category = await this.categoryService.update(
			paramResult.data.id,
			sub,
			result.data,
		);
		return reply.send({ category });
	};

	remove = async (
		request: FastifyRequest<{ Params: { id: string } }>,
		reply: FastifyReply,
	) => {
		const paramResult = idParamSchema.safeParse(request.params);
		if (!paramResult.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "ID inválido",
			});
		}
		const { sub } = request.user as { sub: string };
		await this.categoryService.remove(paramResult.data.id, sub);
		return reply.code(204).send();
	};
}
