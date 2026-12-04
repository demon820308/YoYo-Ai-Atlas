import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { isRegistrySyncDue, syncComfyRegistryNodes } from "@/lib/comfy-registry";
import { getDb, mapNodeRow, PINNED_ORDER_SQL } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const db = await getDb();
  let { results } = await db
    .prepare(`SELECT * FROM nodes ${PINNED_ORDER_SQL}`)
    .all<Record<string, unknown>>();

  if (await isRegistrySyncDue(db)) {
    if (results.length === 0) {
      await syncComfyRegistryNodes(db);
      const refreshed = await db
        .prepare(`SELECT * FROM nodes ${PINNED_ORDER_SQL}`)
        .all<Record<string, unknown>>();
      results = refreshed.results;
    } else {
      const { ctx } = await getCloudflareContext({ async: true });
      ctx.waitUntil(syncComfyRegistryNodes(db));
    }
  }

  let items = results.map(mapNodeRow);

  if (q) {
    items = items.filter(
      (n) =>
        n.name.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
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

  const name = String(body.name || "").trim();
  const description = String(body.description || "").trim();
  const repo_url = String(body.repo_url || "").trim();
  const install_cmd = String(body.install_cmd || "").trim();
  const version = String(body.version || "v1.0.0").trim();
  const readme_snippet = String(body.readme_snippet || "").trim();
  const tagsInput = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t).trim()).filter(Boolean)
    : String(body.tags || "")
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean);

  if (!name || !repo_url) {
    return NextResponse.json({ error: "节点名称和仓库/下载链接不能为空" }, { status: 400 });
  }

  const id = `node-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const db = await getDb();

  await db
    .prepare(
      `INSERT INTO nodes (id, name, description, repo_url, install_cmd, version, tags, readme_snippet, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      name,
      description || "暂无简介",
      repo_url,
      install_cmd || `git clone ${repo_url}`,
      version,
      JSON.stringify(tagsInput),
      readme_snippet || "请参考仓库 README 安装与使用。",
      now
    )
    .run();

  const created = await db
    .prepare("SELECT * FROM nodes WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  return NextResponse.json({ item: created ? mapNodeRow(created) : null }, { status: 201 });
}
