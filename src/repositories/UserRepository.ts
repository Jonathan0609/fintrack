import { eq } from "drizzle-orm";
import type { DB } from "../db/index.ts";
import type { NewUser, User } from "../db/schema/index.ts";
import { users } from "../db/schema/index.ts";
import type { IUserRepository } from "./interfaces.ts";

export class UserRepository implements IUserRepository {
	constructor(private readonly db: DB) {}

	async findById(id: string): Promise<User | undefined> {
		const [user] = await this.db.select().from(users).where(eq(users.id, id));
		return user;
	}

	async findByEmail(email: string): Promise<User | undefined> {
		const [user] = await this.db
			.select()
			.from(users)
			.where(eq(users.email, email.toLowerCase()));
		return user;
	}

	async create(data: NewUser): Promise<User> {
		const [user] = await this.db.insert(users).values(data).returning();
		return user;
	}
}
