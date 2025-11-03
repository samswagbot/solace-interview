import { NextResponse } from "next/server";
import db from "../../../../db";
import { advocates } from "../../../../db/schema";
import { or, ilike, sql } from "drizzle-orm";

// helper lives outside the handler so it isn't recreated per request
const isInt = (s: string) => /^\d+$/.test(s);

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const limit = Number(searchParams.get("limit")) || 25;
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const offset = (page - 1) * limit;

    const filters: any[] = [];
    const qLike = `%${q}%`;

    if (q) {
      if (isInt(q)) {
        filters.push(sql`${advocates.yearsOfExperience} = ${Number(q)}`);
      } else {
        filters.push(
          or(
            ilike(advocates.firstName, qLike),
            ilike(advocates.lastName, qLike),
            ilike(advocates.city, qLike),
            ilike(advocates.degree, qLike),
            sql`(${advocates.phoneNumber})::text ILIKE ${qLike}`,
            sql`(${advocates.specialties})::text ILIKE ${qLike}`
          )
        );
      }
    }

    const data = await db
      .select()
      .from(advocates)
      .where(filters.length ? sql.join(filters, sql` AND `) : undefined)
      .limit(limit)
      .offset(offset);

    return NextResponse.json({ data });
  } catch (err) {
    console.error("❌ /api/advocates/search error:", err);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
