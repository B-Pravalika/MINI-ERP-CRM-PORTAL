import fs from "fs";
import path from "path";
import pool from "../config/db";

async function runScript(filePath: string, scriptName: string) {
  console.log(`Starting execution of ${scriptName}...`);
  try {
    const sql = fs.readFileSync(filePath, "utf-8");
    await pool.query(sql);
    console.log(`Successfully executed ${scriptName}!`);
  } catch (error: any) {
    console.error(`Error executing ${scriptName}:`, error.message);
    throw error;
  }
}

export async function initDatabase() {
  const schemaPath = path.resolve(__dirname, "schema.sql");
  await runScript(schemaPath, "schema.sql");
}

export async function seedDatabase() {
  const seedPath = path.resolve(__dirname, "seed.sql");
  await runScript(seedPath, "seed.sql");
}

async function main() {
  const arg = process.argv[2];
  try {
    if (arg === "--seed") {
      await seedDatabase();
    } else if (arg === "--all") {
      await initDatabase();
      await seedDatabase();
    } else {
      await initDatabase();
    }
  } catch (err) {
    console.error("Database initialization failed.");
    process.exit(1);
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  main();
}
