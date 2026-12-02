import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "../config/env.js";
import * as schema from "./schema.js";

export const sql = postgres(env.DATABASE_URL, { max: 10, idle_timeout: 20, prepare: true });
export const db = drizzle(sql, { schema });
export type Db = typeof db;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
/** Anything that can run queries: the pool or a transaction. */
export type DbLike = Db | Tx;
export { schema };
