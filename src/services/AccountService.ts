import type { Account } from "../db/schema/index.ts";
import { NotFoundError } from "../errors/AppError.ts";
import type { IAccountRepository } from "../repositories/index.ts";

export interface CreateAccountData {
	name: string;
	type?: "checking" | "savings" | "cash" | "investment" | "other";
	balance?: number;
	currency?: string;
	description?: string;
}

export interface UpdateAccountData {
	name?: string;
	type?: "checking" | "savings" | "cash" | "investment" | "other";
	balance?: number;
	currency?: string;
	description?: string;
	isActive?: boolean;
}

export interface AccountSummary {
	accounts: Account[];
	summary: { totalBalance: number; count: number };
}

export class AccountService {
	constructor(private readonly accountRepo: IAccountRepository) {}

	async list(userId: string): Promise<AccountSummary> {
		const accounts = await this.accountRepo.findAllByUser(userId);
		const totalBalance = accounts.reduce(
			(sum, a) => sum + Number(a.balance),
			0,
		);
		return { accounts, summary: { totalBalance, count: accounts.length } };
	}

	async getOne(id: string, userId: string): Promise<Account> {
		const account = await this.accountRepo.findByIdAndUser(id, userId);
		if (!account) throw new NotFoundError("Conta");
		return account;
	}

	async create(userId: string, data: CreateAccountData): Promise<Account> {
		return this.accountRepo.create({
			userId,
			name: data.name,
			type: data.type ?? "checking",
			balance: String(data.balance ?? 0),
			currency: data.currency ?? "BRL",
			description: data.description,
		});
	}

	async update(
		id: string,
		userId: string,
		data: UpdateAccountData,
	): Promise<Account> {
		const existing = await this.accountRepo.findByIdAndUser(id, userId);
		if (!existing) throw new NotFoundError("Conta");
		const { balance, ...rest } = data;
		return this.accountRepo.update(id, {
			...rest,
			...(balance !== undefined ? { balance: String(balance) } : {}),
		});
	}

	async remove(id: string, userId: string): Promise<void> {
		const existing = await this.accountRepo.findByIdAndUser(id, userId);
		if (!existing) throw new NotFoundError("Conta");
		await this.accountRepo.update(id, { isActive: false });
	}
}
