import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema/index.ts";

const connectionString = process.env.DATABASE_URL!;

export const migrationClient = postgres(connectionString, { max: 1 });

const queryClient = postgres(connectionString);

export const db = drizzle(queryClient, {
	schema,
	logger: process.env.NODE_ENV === "development",
});

export type DB = typeof db;
