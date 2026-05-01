import { loadEnvConfig } from "@next/env";
import { execFileSync } from "node:child_process";
import { URL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

import { Client } from "pg";

loadEnvConfig(process.cwd());

function getDatabaseConfig() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required.");
  }

  const parsed = new URL(databaseUrl);
  const databaseName = parsed.pathname.replace(/^\//, "");
  const schemaName = parsed.searchParams.get("schema") ?? "public";

  if (!databaseName) {
    throw new Error("DATABASE_URL must include a database name.");
  }

  return {
    databaseUrl,
    databaseName,
    schemaName,
    adminUrl: new URL(databaseUrl)
  };
}

const requiredTables = [
  "User",
  "Account",
  "Session",
  "VerificationToken",
  "Role",
  "Permission",
  "UserRole",
  "RolePermission",
  "Category",
  "Item",
  "Invoice",
  "InvoiceItem",
  "CashSession",
  "CashTransaction",
  "ScheduledTask",
  "ExecutionLog",
  "FiscalJob",
  "AuditLog"
] as const;

async function ensureDatabaseExists() {
  const { databaseName, adminUrl } = getDatabaseConfig();

  adminUrl.pathname = "/postgres";

  const client = new Client({
    connectionString: adminUrl.toString()
  });

  await client.connect();

  try {
    const check = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [databaseName]);

    if (check.rowCount && check.rowCount > 0) {
      console.log(`Database "${databaseName}" already exists.`);
      return;
    }

    console.log(`Creating database "${databaseName}"...`);
    await client.query(`CREATE DATABASE "${databaseName.replaceAll('"', '""')}"`);
    console.log(`Database "${databaseName}" created.`);
  } finally {
    await client.end();
  }
}

async function areRequiredTablesAvailable() {
  const { databaseUrl, schemaName } = getDatabaseConfig();
  const client = new Client({
    connectionString: databaseUrl
  });

  await client.connect();

  try {
    const result = await client.query<{ table_name: string }>(
      `
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = $1
          AND table_name = ANY($2::text[])
      `,
      [schemaName, requiredTables]
    );

    const availableTables = new Set(result.rows.map((row) => row.table_name));
    const missingTables = requiredTables.filter((tableName) => !availableTables.has(tableName));

    if (missingTables.length === 0) {
      console.log(`Required tables already exist in schema "${schemaName}".`);
      return true;
    }

    console.log(
      `Missing required tables in schema "${schemaName}": ${missingTables.join(", ")}. Schema sync will run.`
    );
    return false;
  } finally {
    await client.end();
  }
}

async function withRetry<T>(operationName: string, operation: () => Promise<T>, attempts = 12, waitMs = 5000) {
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      if (attempt === attempts) {
        break;
      }

      const description = error instanceof Error ? error.message : String(error);
      console.log(
        `${operationName} failed on attempt ${attempt}/${attempts}: ${description}. Retrying in ${waitMs / 1000}s...`
      );
      await delay(waitMs);
    }
  }

  throw lastError;
}

function run(command: string, args: string[]) {
  console.log(`Running: ${command} ${args.join(" ")}`);
  execFileSync(command, args, {
    stdio: "inherit",
    env: process.env
  });
}

async function main() {
  await withRetry("Database bootstrap", ensureDatabaseExists);
  run("npm", ["run", "db:generate"]);

  const tablesAvailable = await withRetry("Required table inspection", areRequiredTablesAvailable);

  if (!tablesAvailable) {
    await withRetry("Prisma schema sync", async () => {
      run("npm", ["run", "db:push"]);
    });

    await withRetry("Required table verification", async () => {
      const ready = await areRequiredTablesAvailable();

      if (!ready) {
        throw new Error("Required tables are still missing after Prisma schema sync.");
      }
    });
  }

  await withRetry("Database seed", async () => {
    run("npm", ["run", "db:seed"]);
  });
  run("npm", ["run", "start"]);
}

main().catch((error) => {
  console.error("Startup bootstrap failed:", error);
  process.exit(1);
});
