import { z } from "zod";

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const registerSchema = z.object({
	name: z.string().min(2, "Nome deve ter ao menos 2 caracteres").max(100),
	email: z.string().email("E-mail inválido"),
	password: z
		.string()
		.min(8, "Senha deve ter ao menos 8 caracteres")
		.regex(/[A-Z]/, "Senha deve conter ao menos uma letra maiúscula")
		.regex(/[0-9]/, "Senha deve conter ao menos um número"),
});

export const loginSchema = z.object({
	email: z.string().email("E-mail inválido"),
	password: z.string().min(1, "Senha obrigatória"),
});

export const refreshTokenSchema = z.object({
	refreshToken: z.string().min(1),
});

// ─── Accounts ─────────────────────────────────────────────────────────────────

export const createAccountSchema = z.object({
	name: z.string().min(1, "Nome da conta obrigatório").max(100),
	type: z
		.enum(["checking", "savings", "cash", "investment", "other"])
		.default("checking"),
	balance: z.number().default(0),
	currency: z.string().length(3).default("BRL"),
	description: z.string().max(500).optional(),
});

export const updateAccountSchema = createAccountSchema.partial().extend({
	isActive: z.boolean().optional(),
});

// ─── Categories ───────────────────────────────────────────────────────────────

export const createCategorySchema = z.object({
	name: z.string().min(1, "Nome da categoria obrigatório").max(100),
	type: z.enum(["income", "expense"]),
	color: z
		.string()
		.regex(/^#[0-9A-Fa-f]{6}$/, "Cor deve ser um hex válido")
		.default("#6366f1"),
	icon: z.string().max(50).default("tag"),
});

export const updateCategorySchema = createCategorySchema.partial();

// ─── Transactions ─────────────────────────────────────────────────────────────

export const createTransactionSchema = z.object({
	accountId: z.string().uuid("ID de conta inválido"),
	categoryId: z.string().uuid("ID de categoria inválido").optional(),
	type: z.enum(["income", "expense"]),
	status: z
		.enum(["pending", "paid", "cancelled", "overdue"])
		.default("pending"),
	amount: z.number().positive("Valor deve ser positivo"),
	description: z.string().min(1, "Descrição obrigatória").max(255),
	notes: z.string().max(1000).optional(),
	dueDate: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve ser no formato YYYY-MM-DD"),
	paidAt: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve ser no formato YYYY-MM-DD")
		.optional(),
	recurrence: z
		.enum(["none", "daily", "weekly", "monthly", "yearly"])
		.default("none"),
	tags: z.array(z.string().max(50)).max(10).optional(),
});

export const updateTransactionSchema = createTransactionSchema.partial();

export const listTransactionsSchema = z.object({
	page: z.coerce.number().min(1).default(1),
	limit: z.coerce.number().min(1).max(100).default(20),
	type: z.enum(["income", "expense"]).optional(),
	status: z.enum(["pending", "paid", "cancelled", "overdue"]).optional(),
	accountId: z.string().uuid().optional(),
	categoryId: z.string().uuid().optional(),
	from: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional(),
	to: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional(),
	search: z.string().max(100).optional(),
});

// ─── Param Schemas ────────────────────────────────────────────────────────────

export const idParamSchema = z.object({
	id: z.string().uuid("ID inválido"),
});

// ─── Types ────────────────────────────────────────────────────────────────────

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type ListTransactionsInput = z.infer<typeof listTransactionsSchema>;
