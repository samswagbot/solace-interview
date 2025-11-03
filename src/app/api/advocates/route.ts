import db from "../../../db";
import { advocates } from "../../../db/schema";
import { advocateData } from "../../../db/seed/advocates";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const limit = searchParams.get("limit");
    const page = searchParams.get("page");
    const offset = (page - 1) * limit;

    const data = await db.select().from(advocates).limit(limit).offset(offset);

    return NextResponse.json({ data, page, limit });
  } catch (err: any) {
    console.error("[/api/advocates] GET error:", err);

    return NextResponse.json(
      { error: "Failed to load advocates" },
      { status: 500 }
    );
  }
}
