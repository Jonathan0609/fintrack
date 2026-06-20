import type { Transaction } from "../db/schema/index.ts";
import { ConflictError, NotFoundError } from "../errors/AppError.ts";
import { paginate } from "../lib/utils.ts";
import type {
	IAccountRepository,
	ITransactionRepository,
	TransactionFilters,
	TransactionWithRelations,
} from "../repositories/index.ts";

export interface CreateTransactionData {
	accountId: string;
	categoryId?: string;
	type: "income" | "expense";
	status?: "pending" | "paid" | "cancelled" | "overdue";
	amount: number;
	description: string;
	notes?: string;
	dueDate: string;
	paidAt?: string;
	recurrence?: "none" | "daily" | "weekly" | "monthly" | "yearly";
	tags?: string[];
}

export interface UpdateTransactionData {
	accountId?: string;
	categoryId?: string;
	type?: "income" | "expense";
	status?: "pending" | "paid" | "cancelled" | "overdue";
	amount?: number;
	description?: string;
	notes?: string;
	dueDate?: string;
	paidAt?: string;
	recurrence?: "none" | "daily" | "weekly" | "monthly" | "yearly";
	tags?: string[];
}

export interface TransactionSummary {
	totalIncome: number;
	totalExpense: number;
	pendingIncome: number;
	pendingExpense: number;
	paidIncome: number;
	paidExpense: number;
	overdueIncome: number;
	overdueExpense: number;
	balance: number;
	netPaid: number;
	netPending: number;
}

export class TransactionService {
	constructor(
		private readonly transactionRepo: ITransactionRepository,
		private readonly accountRepo: IAccountRepository,
	) {}

	async list(
		userId: string,
		filters: TransactionFilters,
		page: number,
		limit: number,
	) {
		const { rows, total } = await this.transactionRepo.findAll(
			userId,
			filters,
			page,
			limit,
		);
		return paginate(rows, total, page, limit);
	}

	async getOne(id: string, userId: string): Promise<TransactionWithRelations> {
		const tx = await this.transactionRepo.findByIdAndUser(id, userId);
		if (!tx) throw new NotFoundError("Transação");
		return tx;
	}

	async create(
		userId: string,
		data: CreateTransactionData,
	): Promise<Transaction> {
		const account = await this.accountRepo.findByIdAndUser(
			data.accountId,
			userId,
		);
		if (!account) throw new NotFoundError("Conta");

		const tx = await this.transactionRepo.create({
			userId,
			accountId: data.accountId,
			categoryId: data.categoryId,
			type: data.type,
			status: data.status ?? "pending",
			amount: String(data.amount),
			description: data.description,
			notes: data.notes,
			dueDate: data.dueDate,
			paidAt: data.paidAt,
			recurrence: data.recurrence ?? "none",
			tags: data.tags ?? [],
		});

		if (tx.status === "paid") {
			const delta =
				tx.type === "income" ? Number(tx.amount) : -Number(tx.amount);
			await this.accountRepo.incrementBalance(tx.accountId, delta);
		}

		return tx;
	}

	async update(
		id: string,
		userId: string,
		data: UpdateTransactionData,
	): Promise<Transaction> {
		const existing = await this.transactionRepo.findRawByIdAndUser(id, userId);
		if (!existing) throw new NotFoundError("Transação");

		// Revert old balance impact if it was paid
		if (existing.status === "paid") {
			const delta =
				existing.type === "income"
					? -Number(existing.amount)
					: Number(existing.amount);
			await this.accountRepo.incrementBalance(existing.accountId, delta);
		}

		const { amount, ...restData } = data;
		const updated = await this.transactionRepo.update(id, {
			...restData,
			...(amount !== undefined ? { amount: String(amount) } : {}),
		});

		// Apply new balance impact if now paid
		if (updated.status === "paid") {
			const targetAccountId = data.accountId ?? existing.accountId;
			const delta =
				updated.type === "income"
					? Number(updated.amount)
					: -Number(updated.amount);
			await this.accountRepo.incrementBalance(targetAccountId, delta);
		}

		return updated;
	}

	async markAsPaid(id: string, userId: string): Promise<Transaction> {
		const existing = await this.transactionRepo.findRawByIdAndUser(id, userId);
		if (!existing) throw new NotFoundError("Transação");
		if (existing.status === "paid")
			throw new ConflictError("Transação já está marcada como paga.");

		const today = new Date().toISOString().split("T")[0];
		const updated = await this.transactionRepo.update(id, {
			status: "paid",
			paidAt: today,
		});

		const delta =
			existing.type === "income"
				? Number(existing.amount)
				: -Number(existing.amount);
		await this.accountRepo.incrementBalance(existing.accountId, delta);

		return updated;
	}

	async remove(id: string, userId: string): Promise<void> {
		const existing = await this.transactionRepo.findRawByIdAndUser(id, userId);
		if (!existing) throw new NotFoundError("Transação");

		// Revert balance if was paid
		if (existing.status === "paid") {
			const delta =
				existing.type === "income"
					? -Number(existing.amount)
					: Number(existing.amount);
			await this.accountRepo.incrementBalance(existing.accountId, delta);
		}

		await this.transactionRepo.delete(id);
	}

	async getSummary(
		userId: string,
		from?: string,
		to?: string,
	): Promise<TransactionSummary> {
		const rows = await this.transactionRepo.getSummary(userId, from, to);

		const s: TransactionSummary = {
			totalIncome: 0,
			totalExpense: 0,
			pendingIncome: 0,
			pendingExpense: 0,
			paidIncome: 0,
			paidExpense: 0,
			overdueIncome: 0,
			overdueExpense: 0,
			balance: 0,
			netPaid: 0,
			netPending: 0,
		};

		for (const row of rows) {
			const amount = row.totalAmount;
			if (row.type === "income") {
				s.totalIncome += amount;
				if (row.status === "pending") s.pendingIncome += amount;
				if (row.status === "paid") s.paidIncome += amount;
				if (row.status === "overdue") s.overdueIncome += amount;
			} else {
				s.totalExpense += amount;
				if (row.status === "pending") s.pendingExpense += amount;
				if (row.status === "paid") s.paidExpense += amount;
				if (row.status === "overdue") s.overdueExpense += amount;
			}
		}

		s.balance = s.totalIncome - s.totalExpense;
		s.netPaid = s.paidIncome - s.paidExpense;
		s.netPending = s.pendingIncome - s.pendingExpense;

		return s;
	}
}
