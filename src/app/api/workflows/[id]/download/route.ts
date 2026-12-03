import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await getDb();
  const row = await db
    .prepare("SELECT id, title, workflow_json FROM workflows WHERE id = ?")
    .bind(id)
    .first<{ id: string; title: string; workflow_json: string }>();

  if (!row) {
    return NextResponse.json({ error: "工作流不存在" }, { status: 404 });
  }

  await db.prepare("UPDATE workflows SET downloads = downloads + 1 WHERE id = ?").bind(id).run();

  const safeName = row.title.replace(/[^\w\u4e00-\u9fa5-]+/g, "_") || row.id;
  return new NextResponse(row.workflow_json, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(safeName)}.json`,
    },
  });
}
