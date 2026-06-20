import type { FastifyReply, FastifyRequest } from "fastify";
import {
	createAccountSchema,
	idParamSchema,
	updateAccountSchema,
} from "../lib/schemas.ts";
import type { AccountService } from "../services/index.ts";

export class AccountController {
	constructor(private readonly accountService: AccountService) {}

	list = async (request: FastifyRequest, reply: FastifyReply) => {
		const { sub } = request.user as { sub: string };
		const data = await this.accountService.list(sub);
		return reply.send(data);
	};

	getOne = async (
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
		const account = await this.accountService.getOne(paramResult.data.id, sub);
		return reply.send({ account });
	};

	create = async (request: FastifyRequest, reply: FastifyReply) => {
		const result = createAccountSchema.safeParse(request.body);
		if (!result.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "Dados inválidos",
				issues: result.error.flatten().fieldErrors,
			});
		}
		const { sub } = request.user as { sub: string };
		const account = await this.accountService.create(sub, result.data);
		return reply.code(201).send({ account });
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
		const result = updateAccountSchema.safeParse(request.body);
		if (!result.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "Dados inválidos",
				issues: result.error.flatten().fieldErrors,
			});
		}
		const { sub } = request.user as { sub: string };
		const account = await this.accountService.update(
			paramResult.data.id,
			sub,
			result.data,
		);
		return reply.send({ account });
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
		await this.accountService.remove(paramResult.data.id, sub);
		return reply.code(204).send();
	};
}
