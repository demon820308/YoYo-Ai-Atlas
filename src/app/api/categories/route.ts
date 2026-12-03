import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { getDb, mapCategoryRow } from "@/lib/db";

export async function GET() {
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT * FROM workflow_categories ORDER BY sort_order ASC, created_at ASC")
    .all<Record<string, unknown>>();
  return NextResponse.json({ items: results.map(mapCategoryRow) });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "未登录或管理会话已过期" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求体必须是 JSON" }, { status: 400 });
  }

  const name = String(body.name || "").trim();
  if (!name) {
    return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db
    .prepare("SELECT id FROM workflow_categories WHERE name = ?")
    .bind(name)
    .first();
  if (existing) {
    return NextResponse.json({ error: "该分类已存在" }, { status: 409 });
  }

  const maxRow = await db
    .prepare("SELECT COALESCE(MAX(sort_order), 0) as max_order FROM workflow_categories WHERE name != '其他'")
    .first<{ max_order: number }>();
  const sortOrder = typeof body.sort_order === "number" ? body.sort_order : (maxRow?.max_order ?? 0) + 1;
  const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();

  await db
    .prepare(
      "INSERT INTO workflow_categories (id, name, sort_order, created_at) VALUES (?, ?, ?, ?)"
    )
    .bind(id, name, sortOrder, now)
    .run();

  const created = await db
    .prepare("SELECT * FROM workflow_categories WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  return NextResponse.json({ item: created ? mapCategoryRow(created) : null }, { status: 201 });
}
