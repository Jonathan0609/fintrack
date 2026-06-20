import type { FastifyReply, FastifyRequest } from "fastify";

export async function authenticate(
	request: FastifyRequest,
	reply: FastifyReply,
): Promise<void> {
	try {
		await request.jwtVerify();
	} catch {
		reply.code(401).send({
			statusCode: 401,
			error: "Unauthorized",
			message: "Token inválido ou expirado. Faça login novamente.",
		});
	}
}
