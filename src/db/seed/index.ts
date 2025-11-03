import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { advocates } from "../schema";
import { advocateData } from "../seed/advocates";

if (!process.env.DATABASE_URL) {
  console.error("❌ DATABASE_URL is not set");
  process.exit(1);
}

const client = postgres(process.env.DATABASE_URL, { max: 1 });
const db = drizzle(client);

async function seed() {
  try {
    console.log("🌱 Seeding advocates...");

    await db.insert(advocates).values(advocateData).onConflictDoNothing();

    console.log("✅ Seed complete");
  } catch (err) {
    console.error("❌ Seed failed:", err);
  } finally {
    await client.end();
  }
}

seed();
