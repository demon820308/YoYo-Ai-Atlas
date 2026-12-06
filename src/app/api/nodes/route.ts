import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { isRegistrySyncDue, syncComfyRegistryNodes } from "@/lib/comfy-registry";
import { getDb, mapNodeRow, PINNED_ORDER_SQL } from "@/lib/db";
import { fetchGithubNodeMeta } from "@/lib/github-skill";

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

  const repo_url = String(body.repo_url || "").trim();
  if (!repo_url) {
    return NextResponse.json({ error: "GitHub 仓库链接不能为空" }, { status: 400 });
  }

  const inputName = String(body.name || "").trim();
  const inputDesc = String(body.description || "").trim();
  const inputCmd = String(body.install_cmd || "").trim();
  const inputVersion = String(body.version || "").trim();
  const inputReadme = String(body.readme_snippet || "").trim();
  const inputTags = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t).trim()).filter(Boolean)
    : String(body.tags || "")
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean);

  const needsAutoFill =
    !inputName || !inputDesc || !inputCmd || !inputReadme || inputTags.length === 0;
  const auto = needsAutoFill ? await fetchGithubNodeMeta(repo_url) : null;

  const name = inputName || auto?.name || "";
  if (!name) {
    return NextResponse.json({ error: "无法解析节点名称，请检查链接或手动填写" }, { status: 400 });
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
      inputDesc || auto?.description || "暂无简介",
      repo_url,
      inputCmd || auto?.install_cmd || `git clone ${repo_url}`,
      inputVersion || auto?.version || "v1.0.0",
      JSON.stringify(inputTags.length > 0 ? inputTags : auto?.tags || []),
      inputReadme || auto?.readme_snippet || "请参考 GitHub 仓库 README 安装与使用。",
      now
    )
    .run();

  const created = await db
    .prepare("SELECT * FROM nodes WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  return NextResponse.json(
    { item: created ? mapNodeRow(created) : null, autoFetched: auto?.fetched ?? false },
    { status: 201 }
  );
}
