import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { getDb, mapCategoryRow } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "未登录或管理会话已过期" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = await getDb();
  const existing = await db
    .prepare("SELECT * FROM workflow_categories WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) {
    return NextResponse.json({ error: "分类不存在" }, { status: 404 });
  }
  const current = mapCategoryRow(existing);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求体必须是 JSON" }, { status: 400 });
  }

  const nextName =
    typeof body.name === "string" && body.name.trim() ? body.name.trim() : current.name;
  const nextOrder =
    typeof body.sort_order === "number" ? body.sort_order : current.sort_order;

  if (nextName !== current.name) {
    const dup = await db
      .prepare("SELECT id FROM workflow_categories WHERE name = ? AND id != ?")
      .bind(nextName, id)
      .first();
    if (dup) {
      return NextResponse.json({ error: "分类名称已存在" }, { status: 409 });
    }
    await db.batch([
      db
        .prepare("UPDATE workflow_categories SET name = ?, sort_order = ? WHERE id = ?")
        .bind(nextName, nextOrder, id),
      db
        .prepare("UPDATE workflows SET category = ? WHERE category = ?")
        .bind(nextName, current.name),
    ]);
  } else {
    await db
      .prepare("UPDATE workflow_categories SET sort_order = ? WHERE id = ?")
      .bind(nextOrder, id)
      .run();
  }

  const updated = await db
    .prepare("SELECT * FROM workflow_categories WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  return NextResponse.json({ item: updated ? mapCategoryRow(updated) : null });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "未登录或管理会话已过期" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = await getDb();
  const existing = await db
    .prepare("SELECT * FROM workflow_categories WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) {
    return NextResponse.json({ error: "分类不存在" }, { status: 404 });
  }
  const current = mapCategoryRow(existing);
  if (current.name === "其他") {
    return NextResponse.json({ error: "默认兜底分类「其他」不可删除" }, { status: 400 });
  }

  await db.batch([
    db.prepare("UPDATE workflows SET category = '其他' WHERE category = ?").bind(current.name),
    db.prepare("DELETE FROM workflow_categories WHERE id = ?").bind(id),
  ]);

  return NextResponse.json({ ok: true });
}
