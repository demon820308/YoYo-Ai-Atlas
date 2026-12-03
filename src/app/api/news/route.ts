import { NextRequest, NextResponse } from "next/server";
import { getDb, mapNewsRow } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const source = (searchParams.get("source") || "").trim().toLowerCase();
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const db = await getDb();
  const { results } = await db
    .prepare("SELECT * FROM news_items ORDER BY published_at DESC LIMIT 100")
    .all<Record<string, unknown>>();
  let items = results.map(mapNewsRow);

  if (source && source !== "all") {
    items = items.filter((n) => n.source === source);
  }
  if (q) {
    items = items.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.author.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({ items });
}
