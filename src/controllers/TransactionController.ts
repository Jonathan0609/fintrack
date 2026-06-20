import type { FastifyReply, FastifyRequest } from "fastify";
import {
	createTransactionSchema,
	idParamSchema,
	listTransactionsSchema,
	updateTransactionSchema,
} from "../lib/schemas.ts";
import type { TransactionService } from "../services/index.ts";

export class TransactionController {
	constructor(private readonly transactionService: TransactionService) {}

	list = async (request: FastifyRequest, reply: FastifyReply) => {
		const { sub } = request.user as { sub: string };
		const result = listTransactionsSchema.safeParse(request.query);
		if (!result.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "Parâmetros inválidos",
				issues: result.error.flatten().fieldErrors,
			});
		}
		const { page, limit, ...filters } = result.data;
		const data = await this.transactionService.list(sub, filters, page, limit);
		return reply.send(data);
	};

	summary = async (request: FastifyRequest, reply: FastifyReply) => {
		const { sub } = request.user as { sub: string };
		const { from, to } = request.query as { from?: string; to?: string };
		const summary = await this.transactionService.getSummary(sub, from, to);
		return reply.send({ summary });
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
		const transaction = await this.transactionService.getOne(
			paramResult.data.id,
			sub,
		);
		return reply.send({ transaction });
	};

	create = async (request: FastifyRequest, reply: FastifyReply) => {
		const result = createTransactionSchema.safeParse(request.body);
		if (!result.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "Dados inválidos",
				issues: result.error.flatten().fieldErrors,
			});
		}
		const { sub } = request.user as { sub: string };
		const transaction = await this.transactionService.create(sub, result.data);
		return reply.code(201).send({ transaction });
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
		const result = updateTransactionSchema.safeParse(request.body);
		if (!result.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "Dados inválidos",
				issues: result.error.flatten().fieldErrors,
			});
		}
		const { sub } = request.user as { sub: string };
		const transaction = await this.transactionService.update(
			paramResult.data.id,
			sub,
			result.data,
		);
		return reply.send({ transaction });
	};

	markAsPaid = async (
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
		const transaction = await this.transactionService.markAsPaid(
			paramResult.data.id,
			sub,
		);
		return reply.send({ transaction });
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
		await this.transactionService.remove(paramResult.data.id, sub);
		return reply.code(204).send();
	};
}
