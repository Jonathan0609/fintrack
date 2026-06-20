import { and, eq, sql } from "drizzle-orm";
import type { DB } from "../db/index.ts";
import type { Account, NewAccount } from "../db/schema/index.ts";
import { accounts } from "../db/schema/index.ts";
import type { IAccountRepository, UpdateAccountData } from "./interfaces.ts";

export class AccountRepository implements IAccountRepository {
	constructor(private readonly db: DB) {}

	async findAllByUser(userId: string): Promise<Account[]> {
		return this.db
			.select()
			.from(accounts)
			.where(and(eq(accounts.userId, userId), eq(accounts.isActive, true)));
	}

	async findByIdAndUser(
		id: string,
		userId: string,
	): Promise<Account | undefined> {
		const [account] = await this.db
			.select()
			.from(accounts)
			.where(and(eq(accounts.id, id), eq(accounts.userId, userId)));
		return account;
	}

	async create(data: NewAccount): Promise<Account> {
		const [account] = await this.db.insert(accounts).values(data).returning();
		return account;
	}

	async update(id: string, data: UpdateAccountData): Promise<Account> {
		const payload: Record<string, unknown> = { ...data, updatedAt: new Date() };
		if (data.balance !== undefined) {
			payload.balance = String(data.balance);
		}
		const [account] = await this.db
			.update(accounts)
			.set(payload)
			.where(eq(accounts.id, id))
			.returning();
		return account;
	}

	async incrementBalance(id: string, delta: number): Promise<void> {
		await this.db
			.update(accounts)
			.set({
				balance: sql`${accounts.balance} + ${String(delta)}`,
				updatedAt: new Date(),
			})
			.where(eq(accounts.id, id));
	}
}
