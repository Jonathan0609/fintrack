import type { FastifyReply, FastifyRequest } from "fastify";
import {
	loginSchema,
	refreshTokenSchema,
	registerSchema,
} from "../lib/schemas.ts";
import type { AuthService } from "../services/index.ts";

export class AuthController {
	constructor(private readonly authService: AuthService) {}

	register = async (request: FastifyRequest, reply: FastifyReply) => {
		const result = registerSchema.safeParse(request.body);
		if (!result.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "Dados inválidos",
				issues: result.error.flatten().fieldErrors,
			});
		}
		const { name, email, password } = result.data;
		const data = await this.authService.register(name, email, password);
		return reply.code(201).send(data);
	};

	login = async (request: FastifyRequest, reply: FastifyReply) => {
		const result = loginSchema.safeParse(request.body);
		if (!result.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "Dados inválidos",
				issues: result.error.flatten().fieldErrors,
			});
		}
		const { email, password } = result.data;
		const data = await this.authService.login(email, password);
		return reply.send(data);
	};

	refresh = async (request: FastifyRequest, reply: FastifyReply) => {
		const result = refreshTokenSchema.safeParse(request.body);
		if (!result.success) {
			return reply.code(400).send({
				statusCode: 400,
				error: "Bad Request",
				message: "refreshToken obrigatório",
			});
		}
		const data = await this.authService.refresh(result.data.refreshToken);
		return reply.send(data);
	};

	me = async (request: FastifyRequest, reply: FastifyReply) => {
		const { sub } = request.user as { sub: string };
		const user = await this.authService.me(sub);
		return reply.send({ user });
	};

	logout = async (request: FastifyRequest, reply: FastifyReply) => {
		const result = refreshTokenSchema.safeParse(request.body);
		if (result.success) {
			await this.authService.logout(result.data.refreshToken);
		}
		return reply.send({ message: "Logout realizado com sucesso." });
	};
}
