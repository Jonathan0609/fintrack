import type { Category } from "../db/schema/index.ts";
import { NotFoundError } from "../errors/AppError.ts";
import type { ICategoryRepository } from "../repositories/index.ts";

export interface CreateCategoryData {
	name: string;
	type: "income" | "expense";
	color?: string;
	icon?: string;
}

export interface UpdateCategoryData {
	name?: string;
	type?: "income" | "expense";
	color?: string;
	icon?: string;
}

export class CategoryService {
	constructor(private readonly categoryRepo: ICategoryRepository) {}

	async list(userId: string, type?: "income" | "expense"): Promise<Category[]> {
		return this.categoryRepo.findAllByUser(userId, type);
	}

	async create(userId: string, data: CreateCategoryData): Promise<Category> {
		return this.categoryRepo.create({
			userId,
			name: data.name,
			type: data.type,
			color: data.color ?? "#6366f1",
			icon: data.icon ?? "tag",
		});
	}

	async update(
		id: string,
		userId: string,
		data: UpdateCategoryData,
	): Promise<Category> {
		const existing = await this.categoryRepo.findByIdAndUser(id, userId);
		if (!existing) throw new NotFoundError("Categoria");
		return this.categoryRepo.update(id, data);
	}

	async remove(id: string, userId: string): Promise<void> {
		const existing = await this.categoryRepo.findByIdAndUser(id, userId);
		if (!existing) throw new NotFoundError("Categoria");
		await this.categoryRepo.delete(id);
	}
}
