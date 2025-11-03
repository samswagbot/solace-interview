import { NextResponse } from "next/server";
import db from "../../../../db";
import { advocates } from "../../../../db/schema";

export async function DELETE() {
  try {
    await db.delete(advocates);
    return NextResponse.json({ message: "✅ All advocates deleted" });
  } catch (err) {
    console.error("❌ Failed to clear advocates:", err);
    return NextResponse.json(
      { error: "Failed to clear advocates" },
      { status: 500 }
    );
  }
}
