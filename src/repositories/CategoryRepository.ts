import { and, eq } from "drizzle-orm";
import type { DB } from "../db/index.ts";
import type { Category, NewCategory } from "../db/schema/index.ts";
import { categories } from "../db/schema/index.ts";
import type { ICategoryRepository, UpdateCategoryData } from "./interfaces.ts";

export class CategoryRepository implements ICategoryRepository {
	constructor(private readonly db: DB) {}

	async findAllByUser(
		userId: string,
		type?: "income" | "expense",
	): Promise<Category[]> {
		const where = type
			? and(eq(categories.userId, userId), eq(categories.type, type))
			: eq(categories.userId, userId);

		return this.db.select().from(categories).where(where);
	}

	async findByIdAndUser(
		id: string,
		userId: string,
	): Promise<Category | undefined> {
		const [category] = await this.db
			.select()
			.from(categories)
			.where(and(eq(categories.id, id), eq(categories.userId, userId)));
		return category;
	}

	async create(data: NewCategory): Promise<Category> {
		const [category] = await this.db
			.insert(categories)
			.values(data)
			.returning();
		return category;
	}

	async update(id: string, data: UpdateCategoryData): Promise<Category> {
		const [category] = await this.db
			.update(categories)
			.set(data)
			.where(eq(categories.id, id))
			.returning();
		return category;
	}

	async delete(id: string): Promise<void> {
		await this.db.delete(categories).where(eq(categories.id, id));
	}
}
