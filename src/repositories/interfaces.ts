import type {
	Account,
	Category,
	NewAccount,
	NewCategory,
	NewTransaction,
	NewUser,
	RefreshToken,
	Transaction,
	User,
} from "../db/schema/index.ts";

// ─── Users ────────────────────────────────────────────────────────────────────

export interface IUserRepository {
	findById(id: string): Promise<User | undefined>;
	findByEmail(email: string): Promise<User | undefined>;
	create(data: NewUser): Promise<User>;
}

// ─── Refresh Tokens ───────────────────────────────────────────────────────────

export interface IRefreshTokenRepository {
	findValidToken(token: string): Promise<RefreshToken | undefined>;
	create(data: {
		userId: string;
		token: string;
		expiresAt: Date;
	}): Promise<RefreshToken>;
	deleteById(id: string): Promise<void>;
	deleteByToken(token: string): Promise<void>;
}

// ─── Accounts ─────────────────────────────────────────────────────────────────

export type UpdateAccountData = Partial<
	Pick<
		NewAccount,
		"name" | "type" | "balance" | "currency" | "description" | "isActive"
	>
>;

export interface IAccountRepository {
	findAllByUser(userId: string): Promise<Account[]>;
	findByIdAndUser(id: string, userId: string): Promise<Account | undefined>;
	create(data: NewAccount): Promise<Account>;
	update(id: string, data: UpdateAccountData): Promise<Account>;
	incrementBalance(id: string, delta: number): Promise<void>;
}

// ─── Categories ───────────────────────────────────────────────────────────────

export type UpdateCategoryData = Partial<
	Pick<NewCategory, "name" | "type" | "color" | "icon">
>;

export interface ICategoryRepository {
	findAllByUser(
		userId: string,
		type?: "income" | "expense",
	): Promise<Category[]>;
	findByIdAndUser(id: string, userId: string): Promise<Category | undefined>;
	create(data: NewCategory): Promise<Category>;
	update(id: string, data: UpdateCategoryData): Promise<Category>;
	delete(id: string): Promise<void>;
}

// ─── Transactions ─────────────────────────────────────────────────────────────

export type UpdateTransactionData = Partial<
	Pick<
		NewTransaction,
		| "accountId"
		| "categoryId"
		| "type"
		| "status"
		| "amount"
		| "description"
		| "notes"
		| "dueDate"
		| "paidAt"
		| "recurrence"
		| "tags"
	>
>;

export interface TransactionFilters {
	type?: "income" | "expense";
	status?: "pending" | "paid" | "cancelled" | "overdue";
	accountId?: string;
	categoryId?: string;
	from?: string;
	to?: string;
	search?: string;
}

export interface TransactionWithRelations extends Omit<Transaction, "amount"> {
	amount: number;
	account: { id: string; name: string; type: string; currency?: string } | null;
	category: { id: string; name: string; color: string; icon: string } | null;
}

export interface TransactionSummaryRow {
	type: "income" | "expense";
	status: "pending" | "paid" | "cancelled" | "overdue";
	totalAmount: number;
}

export interface ITransactionRepository {
	findAll(
		userId: string,
		filters: TransactionFilters,
		page: number,
		limit: number,
	): Promise<{ rows: TransactionWithRelations[]; total: number }>;
	findByIdAndUser(
		id: string,
		userId: string,
	): Promise<TransactionWithRelations | undefined>;
	findRawByIdAndUser(
		id: string,
		userId: string,
	): Promise<Transaction | undefined>;
	create(data: NewTransaction): Promise<Transaction>;
	update(id: string, data: UpdateTransactionData): Promise<Transaction>;
	delete(id: string): Promise<void>;
	getSummary(
		userId: string,
		from?: string,
		to?: string,
	): Promise<TransactionSummaryRow[]>;
}
