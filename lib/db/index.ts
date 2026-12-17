import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set. See .env.example.");

// Reuse one pool across dev hot reloads instead of opening a new one per edit.
const g = globalThis as unknown as { __pg?: ReturnType<typeof postgres> };
const client = (g.__pg ??= postgres(url, { max: 10 }));

export const db = drizzle(client, { schema, casing: "snake_case" });
export { schema };
