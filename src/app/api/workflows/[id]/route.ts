import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { getDb, mapWorkflowRow, resolvePinnedUpdate } from "@/lib/db";
import { parseComfyWorkflow } from "@/lib/workflow-parser";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await getDb();
  const row = await db
    .prepare("SELECT * FROM workflows WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  if (!row) {
    return NextResponse.json({ error: "工作流不存在" }, { status: 404 });
  }
  return NextResponse.json({ item: mapWorkflowRow(row) });
}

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
    .prepare("SELECT * FROM workflows WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) {
    return NextResponse.json({ error: "工作流不存在" }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求体必须是 JSON" }, { status: 400 });
  }

  const current = mapWorkflowRow(existing);
  const title = typeof body.title === "string" && body.title.trim() ? body.title.trim() : current.title;
  const category =
    typeof body.category === "string" && body.category.trim() ? body.category.trim() : current.category;
  const description =
    typeof body.description === "string" ? body.description.trim() : current.description;
  const principle =
    typeof body.principle === "string" ? body.principle.trim() : current.principle;
  const tags = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t).trim()).filter(Boolean)
    : typeof body.tags === "string"
      ? body.tags
          .split(/[,，]/)
          .map((t) => t.trim())
          .filter(Boolean)
      : current.tags;
  const images = Array.isArray(body.images)
    ? body.images.map((u) => String(u).trim()).filter(Boolean)
    : typeof body.images === "string"
      ? body.images
          .split(/[\r\n,，]+/)
          .map((u) => u.trim())
          .filter(Boolean)
      : current.images;

  let workflowJson = current.workflow_json;
  let nodeCount = current.node_count;
  let requiredNodes = current.required_nodes;

  if (typeof body.workflow_json === "string" && body.workflow_json.trim()) {
    try {
      const parsed = parseComfyWorkflow(body.workflow_json.trim());
      workflowJson = parsed.formattedJson;
      nodeCount = parsed.nodeCount;
      requiredNodes = parsed.requiredNodes;
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "工作流 JSON 解析失败" },
        { status: 400 }
      );
    }
  }

  const pinRes = await resolvePinnedUpdate(db, "workflows", current.pinned_at, body.pinned);
  if (!pinRes.ok) {
    return NextResponse.json({ error: pinRes.error }, { status: 400 });
  }

  await db
    .prepare(
      `UPDATE workflows
       SET title = ?, category = ?, tags = ?, description = ?, principle = ?, images = ?,
           workflow_json = ?, node_count = ?, required_nodes = ?, pinned_at = ?
       WHERE id = ?`
    )
    .bind(
      title,
      category,
      JSON.stringify(tags),
      description,
      principle,
      JSON.stringify(images),
      workflowJson,
      nodeCount,
      JSON.stringify(requiredNodes),
      pinRes.pinned_at,
      id
    )
    .run();

  const updated = await db
    .prepare("SELECT * FROM workflows WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  return NextResponse.json({ item: updated ? mapWorkflowRow(updated) : null });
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
  const res = await db.prepare("DELETE FROM workflows WHERE id = ?").bind(id).run();
  if ((res.meta?.changes ?? 0) === 0) {
    return NextResponse.json({ error: "工作流不存在" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
