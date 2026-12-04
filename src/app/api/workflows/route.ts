import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { getDb, mapWorkflowRow, PINNED_ORDER_SQL } from "@/lib/db";
import { parseComfyWorkflow } from "@/lib/workflow-parser";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const category = (searchParams.get("category") || "").trim();

  const db = await getDb();
  const { results } = await db
    .prepare(`SELECT * FROM workflows ${PINNED_ORDER_SQL}`)
    .all<Record<string, unknown>>();
  let items = results.map(mapWorkflowRow);

  if (category && category !== "全部") {
    items = items.filter((w) => w.category === category);
  }
  if (q) {
    items = items.filter(
      (w) =>
        w.title.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q) ||
        w.tags.some((t) => t.toLowerCase().includes(q)) ||
        w.required_nodes.some((n) => n.toLowerCase().includes(q))
    );
  }

  return NextResponse.json({ items });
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

  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  const principle = String(body.principle || "").trim();
  const category = String(body.category || "其他").trim();
  const rawJson = String(body.workflow_json || "").trim();
  const imagesInput = Array.isArray(body.images)
    ? body.images.map((u) => String(u).trim()).filter(Boolean)
    : String(body.images || "")
        .split(/[\r\n,，]+/)
        .map((u) => u.trim())
        .filter(Boolean);
  const tagsInput = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t).trim()).filter(Boolean)
    : String(body.tags || "")
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean);

  if (!title || !rawJson) {
    return NextResponse.json({ error: "标题和工作流 JSON 不能为空" }, { status: 400 });
  }

  let parsed;
  try {
    parsed = parseComfyWorkflow(rawJson);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "工作流解析失败" },
      { status: 400 }
    );
  }

  const id = `wf-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const db = await getDb();

  await db
    .prepare(
      `INSERT INTO workflows (id, title, description, principle, images, category, tags, workflow_json, node_count, required_nodes, downloads, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
    )
    .bind(
      id,
      title,
      description || "暂无说明",
      principle,
      JSON.stringify(imagesInput),
      category,
      JSON.stringify(tagsInput),
      parsed.formattedJson,
      parsed.nodeCount,
      JSON.stringify(parsed.requiredNodes),
      now
    )
    .run();

  const created = await db
    .prepare("SELECT * FROM workflows WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  return NextResponse.json({ item: created ? mapWorkflowRow(created) : null }, { status: 201 });
}
