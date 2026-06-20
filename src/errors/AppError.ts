export class AppError extends Error {
	constructor(
		public readonly message: string,
		public readonly statusCode: number = 400,
		public readonly code: string = "BAD_REQUEST",
	) {
		super(message);
		this.name = "AppError";
	}
}

export class NotFoundError extends AppError {
	constructor(resource = "Recurso") {
		super(`${resource} não encontrado.`, 404, "NOT_FOUND");
		this.name = "NotFoundError";
	}
}

export class UnauthorizedError extends AppError {
	constructor(message = "Não autorizado.") {
		super(message, 401, "UNAUTHORIZED");
		this.name = "UnauthorizedError";
	}
}

export class ConflictError extends AppError {
	constructor(message: string) {
		super(message, 409, "CONFLICT");
		this.name = "ConflictError";
	}
}

export class ForbiddenError extends AppError {
	constructor(message = "Acesso negado.") {
		super(message, 403, "FORBIDDEN");
		this.name = "ForbiddenError";
	}
}
