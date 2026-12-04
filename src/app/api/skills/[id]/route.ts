import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { getDb, mapSkillRow, resolvePinnedUpdate } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await getDb();
  const row = await db
    .prepare("SELECT * FROM skills WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  if (!row) {
    return NextResponse.json({ error: "Skill 不存在" }, { status: 404 });
  }
  return NextResponse.json({ item: mapSkillRow(row) });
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
    .prepare("SELECT * FROM skills WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) {
    return NextResponse.json({ error: "Skill 不存在" }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求体必须是 JSON" }, { status: 400 });
  }

  const current = mapSkillRow(existing);
  const name = typeof body.name === "string" && body.name.trim() ? body.name.trim() : current.name;
  const version =
    typeof body.version === "string" && body.version.trim() ? body.version.trim() : current.version;
  const repo_url =
    typeof body.repo_url === "string" && body.repo_url.trim()
      ? body.repo_url.trim()
      : current.repo_url;
  const install_cmd =
    typeof body.install_cmd === "string" ? body.install_cmd.trim() : current.install_cmd;
  const description =
    typeof body.description === "string" ? body.description.trim() : current.description;
  const readme_snippet =
    typeof body.readme_snippet === "string" ? body.readme_snippet.trim() : current.readme_snippet;
  const tags = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t).trim()).filter(Boolean)
    : typeof body.tags === "string"
      ? body.tags
          .split(/[,，]/)
          .map((t) => t.trim())
          .filter(Boolean)
      : current.tags;

  const pinRes = await resolvePinnedUpdate(db, "skills", current.pinned_at, body.pinned);
  if (!pinRes.ok) {
    return NextResponse.json({ error: pinRes.error }, { status: 400 });
  }

  await db
    .prepare(
      `UPDATE skills
       SET name = ?, version = ?, repo_url = ?, install_cmd = ?, description = ?, readme_snippet = ?, tags = ?, pinned_at = ?
       WHERE id = ?`
    )
    .bind(
      name,
      version,
      repo_url,
      install_cmd,
      description,
      readme_snippet,
      JSON.stringify(tags),
      pinRes.pinned_at,
      id
    )
    .run();

  const updated = await db
    .prepare("SELECT * FROM skills WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  return NextResponse.json({ item: updated ? mapSkillRow(updated) : null });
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
  const res = await db.prepare("DELETE FROM skills WHERE id = ?").bind(id).run();
  if ((res.meta.changes ?? 0) === 0) {
    return NextResponse.json({ error: "Skill 不存在" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
