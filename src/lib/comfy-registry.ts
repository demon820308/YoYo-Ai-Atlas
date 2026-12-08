import { normalizeRepoKey } from "@/lib/github-skill";

export const COMFY_REGISTRY_PUBLISHER =
  process.env.COMFY_REGISTRY_PUBLISHER || "demon820308";

const SYNC_LOG_ID = "nodes-registry-sync";
const SYNC_COOLDOWN_MS = 60 * 60 * 1000; // 1 hour

interface RegistryNodePayload {
  id?: string;
  name?: string;
  description?: string;
  repository?: string;
  category?: string;
  tags?: string[];
  status?: string;
  created_at?: string;
  latest_version?: { version?: string };
}

export interface RegistrySyncResult {
  synced: boolean;
  skipped?: boolean;
  total: number;
  inserted: number;
  error?: string;
}

export async function isRegistrySyncDue(db: D1Database): Promise<boolean> {
  const row = await db
    .prepare("SELECT created_at FROM sync_logs WHERE id = ?")
    .bind(SYNC_LOG_ID)
    .first<{ created_at: string }>();
  if (!row?.created_at) return true;
  const elapsed = Date.now() - Date.parse(row.created_at);
  return Number.isNaN(elapsed) || elapsed >= SYNC_COOLDOWN_MS;
}

export async function syncComfyRegistryNodes(
  db: D1Database,
  options?: { force?: boolean }
): Promise<RegistrySyncResult> {
  const force = Boolean(options?.force);
  if (!force && !(await isRegistrySyncDue(db))) {
    return { synced: false, skipped: true, total: 0, inserted: 0 };
  }

  const publisher = COMFY_REGISTRY_PUBLISHER;
  const apiUrl = `https://api.comfy.org/publishers/${encodeURIComponent(publisher)}/nodes`;

  let items: RegistryNodePayload[];
  try {
    const res = await fetch(apiUrl, {
      headers: {
        Accept: "application/json",
        "User-Agent": "yoyo-ai-atlas",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      return { synced: false, total: 0, inserted: 0, error: `HTTP ${res.status}` };
    }
    const data = (await res.json()) as unknown;
    items = Array.isArray(data) ? (data as RegistryNodePayload[]) : [];
  } catch (err) {
    return {
      synced: false,
      total: 0,
      inserted: 0,
      error: err instanceof Error ? err.message : "请求 Comfy Registry 失败",
    };
  }

  const active = items.filter(
    (n) => n.id && (!n.status || n.status === "NodeStatusActive")
  );
  const now = new Date().toISOString();
  let inserted = 0;

  const existingRows = await db
    .prepare("SELECT repo_url FROM nodes")
    .all<{ repo_url: string }>();
  const existingRepoKeys = new Set(
    existingRows.results.map((r) => normalizeRepoKey(r.repo_url))
  );

  // INSERT OR IGNORE preserves any manual customizations the admin made to existing nodes
  for (const n of active) {
    const id = String(n.id).trim();
    const name = String(n.name || id).trim();
    const description = String(n.description || "暂无简介").trim();
    const registryUrl = `https://registry.comfy.org/publishers/${publisher}/nodes/${id}`;
    const repoUrl = String(n.repository || registryUrl).trim();
    const repoKey = normalizeRepoKey(repoUrl);
    if (existingRepoKeys.has(repoKey)) {
      continue;
    }
    const installCmd = `comfy node registry-install ${id}`;
    const version = String(n.latest_version?.version || "latest").trim();
    const tags = Array.isArray(n.tags) && n.tags.length > 0
      ? n.tags.map(String).filter(Boolean)
      : n.category
        ? [String(n.category).trim()].filter(Boolean)
        : [];
    const readmeSnippet = `自动同步自 Comfy Registry：${registryUrl}`;
    const createdAt = n.created_at ? String(n.created_at) : now;

    const res = await db
      .prepare(
        `INSERT OR IGNORE INTO nodes
         (id, name, description, repo_url, install_cmd, version, tags, readme_snippet, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        name,
        description,
        repoUrl,
        installCmd,
        version,
        JSON.stringify(tags),
        readmeSnippet,
        createdAt
      )
      .run();

    if ((res.meta.changes ?? 0) > 0) {
      inserted += 1;
      existingRepoKeys.add(repoKey);
    }
  }

  await db
    .prepare(
      `INSERT INTO sync_logs (id, inserted_or_updated, sources_json, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         inserted_or_updated = excluded.inserted_or_updated,
         sources_json = excluded.sources_json,
         created_at = excluded.created_at`
    )
    .bind(
      SYNC_LOG_ID,
      inserted,
      JSON.stringify([{ source: "comfy-registry", ok: true, count: active.length }]),
      now
    )
    .run();

  return { synced: true, total: active.length, inserted };
}
