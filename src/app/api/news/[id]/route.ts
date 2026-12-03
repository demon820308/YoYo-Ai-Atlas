import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "未登录或管理会话已过期" }, { status: 401 });
  }
  const { id } = await context.params;
  const db = await getDb();
  const res = await db.prepare("DELETE FROM news_items WHERE id = ?").bind(id).run();
  if ((res.meta?.changes ?? 0) === 0) {
    return NextResponse.json({ error: "动态不存在" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
