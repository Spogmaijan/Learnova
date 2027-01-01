import mysql from "mysql2/promise";

const required = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"] as const;

for (const key of required) {
  if (!process.env[key]) {
    // Fail at query time with a clear configuration message rather than
    // exposing credentials or crashing during static page generation.
  }
}

const globalForDb = globalThis as typeof globalThis & {
  learnovaPool?: mysql.Pool;
};

export const db =
  globalForDb.learnovaPool ??
  mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? "4000"),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : undefined,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.learnovaPool = db;
}

export function assertDatabaseConfigured() {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing database environment variables: ${missing.join(", ")}`);
  }
}
