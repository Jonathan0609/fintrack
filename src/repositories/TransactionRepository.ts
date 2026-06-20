import { and, count, eq, gte, like, lte, sum } from "drizzle-orm";
import type { DB } from "../db/index.ts";
import type { NewTransaction, Transaction } from "../db/schema/index.ts";
import { accounts, categories, transactions } from "../db/schema/index.ts";
import type {
	ITransactionRepository,
	TransactionFilters,
	TransactionSummaryRow,
	TransactionWithRelations,
	UpdateTransactionData,
} from "./interfaces.ts";

export class TransactionRepository implements ITransactionRepository {
	constructor(private readonly db: DB) {}

	private buildConditions(userId: string, filters: TransactionFilters) {
		const conditions = [eq(transactions.userId, userId)];
		if (filters.type) conditions.push(eq(transactions.type, filters.type));
		if (filters.status)
			conditions.push(eq(transactions.status, filters.status));
		if (filters.accountId)
			conditions.push(eq(transactions.accountId, filters.accountId));
		if (filters.categoryId)
			conditions.push(eq(transactions.categoryId, filters.categoryId));
		if (filters.from) conditions.push(gte(transactions.dueDate, filters.from));
		if (filters.to) conditions.push(lte(transactions.dueDate, filters.to));
		if (filters.search)
			conditions.push(like(transactions.description, `%${filters.search}%`));
		return and(...conditions);
	}

	private readonly withRelationsSelect = {
		id: transactions.id,
		userId: transactions.userId,
		accountId: transactions.accountId,
		categoryId: transactions.categoryId,
		type: transactions.type,
		status: transactions.status,
		amount: transactions.amount,
		description: transactions.description,
		notes: transactions.notes,
		dueDate: transactions.dueDate,
		paidAt: transactions.paidAt,
		recurrence: transactions.recurrence,
		tags: transactions.tags,
		createdAt: transactions.createdAt,
		updatedAt: transactions.updatedAt,
		account: {
			id: accounts.id,
			name: accounts.name,
			type: accounts.type,
			currency: accounts.currency,
		},
		category: {
			id: categories.id,
			name: categories.name,
			color: categories.color,
			icon: categories.icon,
		},
	} as const;

	private mapRow(row: {
		amount: string;
		account: {
			id: string | null;
			name: string | null;
			type: string | null;
			currency: string | null;
		};
		category: {
			id: string | null;
			name: string | null;
			color: string | null;
			icon: string | null;
		};
		[key: string]: unknown;
	}): TransactionWithRelations {
		return {
			...(row as unknown as Transaction),
			amount: Number(row.amount),
			account: row.account.id
				? (row.account as TransactionWithRelations["account"])
				: null,
			category: row.category.id
				? (row.category as TransactionWithRelations["category"])
				: null,
		};
	}

	async findAll(
		userId: string,
		filters: TransactionFilters,
		page: number,
		limit: number,
	): Promise<{ rows: TransactionWithRelations[]; total: number }> {
		const where = this.buildConditions(userId, filters);
		const offset = (page - 1) * limit;

		const [{ total }] = await this.db
			.select({ total: count() })
			.from(transactions)
			.where(where);

		const rows = await this.db
			.select(this.withRelationsSelect)
			.from(transactions)
			.leftJoin(accounts, eq(transactions.accountId, accounts.id))
			.leftJoin(categories, eq(transactions.categoryId, categories.id))
			.where(where)
			.orderBy(transactions.dueDate)
			.limit(limit)
			.offset(offset);

		return {
			rows: rows.map((r) =>
				this.mapRow(r as Parameters<typeof this.mapRow>[0]),
			),
			total,
		};
	}

	async findByIdAndUser(
		id: string,
		userId: string,
	): Promise<TransactionWithRelations | undefined> {
		const [row] = await this.db
			.select(this.withRelationsSelect)
			.from(transactions)
			.leftJoin(accounts, eq(transactions.accountId, accounts.id))
			.leftJoin(categories, eq(transactions.categoryId, categories.id))
			.where(and(eq(transactions.id, id), eq(transactions.userId, userId)));

		if (!row) return undefined;
		return this.mapRow(row as Parameters<typeof this.mapRow>[0]);
	}

	async findRawByIdAndUser(
		id: string,
		userId: string,
	): Promise<Transaction | undefined> {
		const [tx] = await this.db
			.select()
			.from(transactions)
			.where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
		return tx;
	}

	async create(data: NewTransaction): Promise<Transaction> {
		const [tx] = await this.db
			.insert(transactions)
			.values({
				...data,
				amount: String(data.amount),
			})
			.returning();
		return tx;
	}

	async update(id: string, data: UpdateTransactionData): Promise<Transaction> {
		const payload: Record<string, unknown> = { ...data, updatedAt: new Date() };
		if (data.amount !== undefined) {
			payload.amount = String(data.amount);
		}
		const [tx] = await this.db
			.update(transactions)
			.set(payload)
			.where(eq(transactions.id, id))
			.returning();
		return tx;
	}

	async delete(id: string): Promise<void> {
		await this.db.delete(transactions).where(eq(transactions.id, id));
	}

	async getSummary(
		userId: string,
		from?: string,
		to?: string,
	): Promise<TransactionSummaryRow[]> {
		const conditions = [eq(transactions.userId, userId)];
		if (from) conditions.push(gte(transactions.dueDate, from));
		if (to) conditions.push(lte(transactions.dueDate, to));

		const rows = await this.db
			.select({
				type: transactions.type,
				status: transactions.status,
				totalAmount: sum(transactions.amount),
			})
			.from(transactions)
			.where(and(...conditions))
			.groupBy(transactions.type, transactions.status);

		return rows.map((r) => ({
			type: r.type,
			status: r.status,
			totalAmount: Number(r.totalAmount ?? 0),
		}));
	}
}
