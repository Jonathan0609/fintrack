import { and, eq, gt } from "drizzle-orm";
import type { DB } from "../db/index.ts";
import type { RefreshToken } from "../db/schema/index.ts";
import { refreshTokens } from "../db/schema/index.ts";
import type { IRefreshTokenRepository } from "./interfaces.ts";

export class RefreshTokenRepository implements IRefreshTokenRepository {
	constructor(private readonly db: DB) {}

	async findValidToken(token: string): Promise<RefreshToken | undefined> {
		const [record] = await this.db
			.select()
			.from(refreshTokens)
			.where(
				and(
					eq(refreshTokens.token, token),
					gt(refreshTokens.expiresAt, new Date()),
				),
			);
		return record;
	}

	async create(data: {
		userId: string;
		token: string;
		expiresAt: Date;
	}): Promise<RefreshToken> {
		const [record] = await this.db
			.insert(refreshTokens)
			.values(data)
			.returning();
		return record;
	}

	async deleteById(id: string): Promise<void> {
		await this.db.delete(refreshTokens).where(eq(refreshTokens.id, id));
	}

	async deleteByToken(token: string): Promise<void> {
		await this.db.delete(refreshTokens).where(eq(refreshTokens.token, token));
	}
}
