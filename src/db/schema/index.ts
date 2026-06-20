import {
	boolean,
	numeric,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

// ─── Enums ────────────────────────────────────────────────────────────────────

export const accountTypeEnum = pgEnum("account_type", [
	"checking",
	"savings",
	"cash",
	"investment",
	"other",
]);

export const transactionTypeEnum = pgEnum("transaction_type", [
	"income",
	"expense",
]);

export const transactionStatusEnum = pgEnum("transaction_status", [
	"pending",
	"paid",
	"cancelled",
	"overdue",
]);

export const recurrenceEnum = pgEnum("recurrence_type", [
	"none",
	"daily",
	"weekly",
	"monthly",
	"yearly",
]);

// ─── Users ────────────────────────────────────────────────────────────────────

export const users = pgTable("users", {
	id: uuid("id").primaryKey().defaultRandom(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	passwordHash: text("password_hash").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

// ─── Accounts ─────────────────────────────────────────────────────────────────

export const accounts = pgTable("accounts", {
	id: uuid("id").primaryKey().defaultRandom(),
	userId: uuid("user_id")
		.notNull()
		.references(() => users.id, { onDelete: "cascade" }),
	name: text("name").notNull(),
	type: accountTypeEnum("type").notNull().default("checking"),
	balance: numeric("balance", { precision: 15, scale: 2 })
		.notNull()
		.default("0"),
	currency: text("currency").notNull().default("BRL"),
	description: text("description"),
	isActive: boolean("is_active").notNull().default(true),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

// ─── Categories ───────────────────────────────────────────────────────────────

export const categories = pgTable("categories", {
	id: uuid("id").primaryKey().defaultRandom(),
	userId: uuid("user_id")
		.notNull()
		.references(() => users.id, { onDelete: "cascade" }),
	name: text("name").notNull(),
	type: transactionTypeEnum("type").notNull(),
	color: text("color").notNull().default("#6366f1"),
	icon: text("icon").notNull().default("tag"),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

// ─── Transactions ─────────────────────────────────────────────────────────────

export const transactions = pgTable("transactions", {
	id: uuid("id").primaryKey().defaultRandom(),
	userId: uuid("user_id")
		.notNull()
		.references(() => users.id, { onDelete: "cascade" }),
	accountId: uuid("account_id")
		.notNull()
		.references(() => accounts.id, { onDelete: "cascade" }),
	categoryId: uuid("category_id").references(() => categories.id, {
		onDelete: "set null",
	}),
	type: transactionTypeEnum("type").notNull(),
	status: transactionStatusEnum("status").notNull().default("pending"),
	amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
	description: text("description").notNull(),
	notes: text("notes"),
	dueDate: text("due_date").notNull(), // YYYY-MM-DD
	paidAt: text("paid_at"), // YYYY-MM-DD
	recurrence: recurrenceEnum("recurrence").notNull().default("none"),
	tags: text("tags").array(),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

// ─── Refresh Tokens ───────────────────────────────────────────────────────────

export const refreshTokens = pgTable("refresh_tokens", {
	id: uuid("id").primaryKey().defaultRandom(),
	userId: uuid("user_id")
		.notNull()
		.references(() => users.id, { onDelete: "cascade" }),
	token: text("token").notNull().unique(),
	expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

// ─── Types ────────────────────────────────────────────────────────────────────

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
export type RefreshToken = typeof refreshTokens.$inferSelect;
