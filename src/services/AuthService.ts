import bcrypt from "bcryptjs";
import type { User } from "../db/schema/index.ts";
import {
	ConflictError,
	NotFoundError,
	UnauthorizedError,
} from "../errors/AppError.ts";
import { addDays, generateToken } from "../lib/utils.ts";
import type {
	IRefreshTokenRepository,
	IUserRepository,
} from "../repositories/index.ts";

export interface TokenPair {
	accessToken: string;
	refreshToken: string;
}

export interface AuthPayload {
	sub: string;
	email: string;
	name: string;
}

export interface JwtSigner {
	sign(payload: AuthPayload, options: { expiresIn: string }): string;
}

export class AuthService {
	constructor(
		private readonly userRepo: IUserRepository,
		private readonly tokenRepo: IRefreshTokenRepository,
		private readonly jwt: JwtSigner,
	) {}

	async register(
		name: string,
		email: string,
		password: string,
	): Promise<{ user: Pick<User, "id" | "name" | "email" | "createdAt"> }> {
		const existing = await this.userRepo.findByEmail(email);
		if (existing) throw new ConflictError("E-mail já cadastrado.");

		const passwordHash = await bcrypt.hash(password, 12);

		const user = await this.userRepo.create({
			name: name.trim(),
			email: email.toLowerCase(),
			passwordHash,
		});

		return {
			user: {
				id: user.id,
				name: user.name,
				email: user.email,
				createdAt: user.createdAt,
			},
		};
	}

	async login(
		email: string,
		password: string,
	): Promise<TokenPair & { user: Pick<User, "id" | "name" | "email"> }> {
		const user = await this.userRepo.findByEmail(email);
		const valid = user && (await bcrypt.compare(password, user.passwordHash));

		if (!valid) throw new UnauthorizedError("E-mail ou senha incorretos.");

		const tokens = await this.issueTokens(user.id, user.email, user.name);

		return {
			...tokens,
			user: { id: user.id, name: user.name, email: user.email },
		};
	}

	async refresh(refreshToken: string): Promise<TokenPair> {
		const record = await this.tokenRepo.findValidToken(refreshToken);
		if (!record)
			throw new UnauthorizedError("Refresh token inválido ou expirado.");

		const user = await this.userRepo.findById(record.userId);
		if (!user) throw new UnauthorizedError("Usuário não encontrado.");

		// Rotate: delete old, issue new
		await this.tokenRepo.deleteById(record.id);
		return this.issueTokens(user.id, user.email, user.name);
	}

	async logout(refreshToken: string): Promise<void> {
		await this.tokenRepo.deleteByToken(refreshToken);
	}

	async me(
		userId: string,
	): Promise<Pick<User, "id" | "name" | "email" | "createdAt">> {
		const user = await this.userRepo.findById(userId);
		if (!user) throw new NotFoundError("Usuário");
		return {
			id: user.id,
			name: user.name,
			email: user.email,
			createdAt: user.createdAt,
		};
	}

	private async issueTokens(
		userId: string,
		email: string,
		name: string,
	): Promise<TokenPair> {
		const accessToken = this.jwt.sign(
			{ sub: userId, email, name },
			{ expiresIn: "15m" },
		);
		const refreshToken = generateToken();

		await this.tokenRepo.create({
			userId,
			token: refreshToken,
			expiresAt: addDays(new Date(), 30),
		});

		return { accessToken, refreshToken };
	}
}
