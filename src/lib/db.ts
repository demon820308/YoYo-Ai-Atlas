import { getCloudflareContext } from "@opennextjs/cloudflare";
import tutorialsSeed from "@/data/tutorials-seed.json";

let seeded = false;

export async function getDb(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  if (!seeded) {
    await ensureSeeded(env.DB);
    seeded = true;
  }
  return env.DB;
}

export async function getBucket(): Promise<R2Bucket> {
  const { env } = await getCloudflareContext({ async: true });
  return env.BUCKET;
}

async function ensureSeeded(db: D1Database): Promise<void> {
  try {
    const wfCount = await db
      .prepare("SELECT COUNT(*) as c FROM workflows")
      .first<{ c: number }>();
    if ((wfCount?.c ?? 0) === 0) {
      const sampleWorkflow = JSON.stringify(
        {
          last_node_id: 4,
          last_link_id: 3,
          nodes: [
            { id: 1, type: "CheckpointLoaderSimple" },
            { id: 2, type: "CLIPTextEncode" },
            { id: 3, type: "KSampler" },
            { id: 4, type: "SaveImage" },
          ],
        },
        null,
        2
      );
      await db
        .prepare(
          `INSERT OR IGNORE INTO workflows (id, title, description, category, tags, workflow_json, node_count, required_nodes, downloads, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          "wf-starter-txt2img",
          "基础文生图工作流 (Starter Txt2Img)",
          "开箱即用的标准文生图基础管线，包含 Checkpoint 加载、正负提示词编码、KSampler 采样与保存。",
          "文生图",
          JSON.stringify(["入门", "基础", "SDXL"]),
          sampleWorkflow,
          4,
          JSON.stringify(["CLIPTextEncode", "CheckpointLoaderSimple", "KSampler", "SaveImage"]),
          0,
          new Date().toISOString()
        )
        .run();
    }

    const tutCount = await db
      .prepare("SELECT COUNT(*) as c FROM tutorials")
      .first<{ c: number }>();
    if ((tutCount?.c ?? 0) === 0 && Array.isArray(tutorialsSeed)) {
      const now = new Date().toISOString();
      const stmt = db.prepare(
        `INSERT OR IGNORE INTO tutorials (id, slug, tag, title, slogan, subtitle, highlights, toc, body_html, url, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const batch = (
        tutorialsSeed as Array<{
          id: string;
          slug: string;
          tag: string;
          title: string;
          slogan: string;
          subtitle?: string;
          highlights: string[];
          toc?: unknown[];
          body_html?: string;
          url: string;
        }>
      ).map((item) =>
        stmt.bind(
          item.id,
          item.slug,
          item.tag,
          item.title,
          item.slogan,
          item.subtitle || "",
          JSON.stringify(item.highlights || []),
          JSON.stringify(item.toc || []),
          item.body_html || "",
          item.url,
          now
        )
      );
      if (batch.length > 0) {
        await db.batch(batch);
      }
    }

    const catCount = await db
      .prepare("SELECT COUNT(*) as c FROM workflow_categories")
      .first<{ c: number }>();
    if ((catCount?.c ?? 0) === 0) {
      const now = new Date().toISOString();
      const catStmt = db.prepare(
        "INSERT OR IGNORE INTO workflow_categories (id, name, sort_order, created_at) VALUES (?, ?, ?, ?)"
      );
      await db.batch([
        catStmt.bind("cat-txt2img", "文生图", 1, now),
        catStmt.bind("cat-img2img", "图生图", 2, now),
        catStmt.bind("cat-video", "视频生成", 3, now),
        catStmt.bind("cat-other", "其他", 99, now),
      ]);
    }
  } catch {
    // Migrations may not be applied yet during build-time static analysis
  }
}

export const MAX_PINNED_PER_SECTION = 3;
export const PINNED_ORDER_SQL =
  "ORDER BY pinned_at IS NULL ASC, pinned_at DESC, created_at DESC";

export type PinnableTable = "workflows" | "nodes" | "skills" | "tutorials";

export async function resolvePinnedUpdate(
  db: D1Database,
  table: PinnableTable,
  currentPinnedAt: string | null,
  requestedPinned: unknown
): Promise<{ ok: true; pinned_at: string | null } | { ok: false; error: string }> {
  if (typeof requestedPinned !== "boolean") {
    return { ok: true, pinned_at: currentPinnedAt };
  }
  if (!requestedPinned) {
    return { ok: true, pinned_at: null };
  }
  if (currentPinnedAt) {
    return { ok: true, pinned_at: currentPinnedAt };
  }
  const row = await db
    .prepare(`SELECT COUNT(*) as c FROM ${table} WHERE pinned_at IS NOT NULL`)
    .first<{ c: number }>();
  if ((row?.c ?? 0) >= MAX_PINNED_PER_SECTION) {
    return {
      ok: false,
      error: `最多只能置顶 ${MAX_PINNED_PER_SECTION} 条内容，请先取消其他置顶`,
    };
  }
  return { ok: true, pinned_at: new Date().toISOString() };
}

export interface WorkflowRow {
  id: string;
  title: string;
  description: string;
  principle: string;
  images: string[];
  category: string;
  tags: string[];
  workflow_json: string;
  node_count: number;
  required_nodes: string[];
  downloads: number;
  pinned_at: string | null;
  created_at: string;
}

export interface NodeRow {
  id: string;
  name: string;
  description: string;
  repo_url: string;
  install_cmd: string;
  version: string;
  tags: string[];
  readme_snippet: string;
  pinned_at: string | null;
  created_at: string;
}

export interface SkillRow {
  id: string;
  name: string;
  description: string;
  repo_url: string;
  install_cmd: string;
  version: string;
  tags: string[];
  readme_snippet: string;
  pinned_at: string | null;
  created_at: string;
}

export interface NewsRow {
  id: string;
  source: string;
  title: string;
  url: string;
  summary: string;
  author: string;
  score: number;
  published_at: string;
  fetched_at: string;
}

export interface SyncLogRow {
  id: string;
  inserted_or_updated: number;
  sources: Array<{ source: string; ok: boolean; count: number; error?: string }>;
  created_at: string;
}

export interface WorkflowCategoryRow {
  id: string;
  name: string;
  sort_order: number;
  created_at: string;
}

export function mapCategoryRow(row: Record<string, unknown>): WorkflowCategoryRow {
  return {
    id: String(row.id),
    name: String(row.name),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at),
  };
}

function parseJsonArray(val: unknown): string[] {
  if (typeof val !== "string") return [];
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function mapWorkflowRow(row: Record<string, unknown>): WorkflowRow {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    principle: String(row.principle || ""),
    images: parseJsonArray(row.images),
    category: String(row.category),
    tags: parseJsonArray(row.tags),
    workflow_json: String(row.workflow_json),
    node_count: Number(row.node_count),
    required_nodes: parseJsonArray(row.required_nodes),
    downloads: Number(row.downloads),
    pinned_at: row.pinned_at ? String(row.pinned_at) : null,
    created_at: String(row.created_at),
  };
}

export function mapNodeRow(row: Record<string, unknown>): NodeRow {
  return {
    id: String(row.id),
    name: String(row.name),
    description: String(row.description),
    repo_url: String(row.repo_url),
    install_cmd: String(row.install_cmd),
    version: String(row.version),
    tags: parseJsonArray(row.tags),
    readme_snippet: String(row.readme_snippet),
    pinned_at: row.pinned_at ? String(row.pinned_at) : null,
    created_at: String(row.created_at),
  };
}

export function mapSkillRow(row: Record<string, unknown>): SkillRow {
  return mapNodeRow(row);
}

export function mapNewsRow(row: Record<string, unknown>): NewsRow {
  return {
    id: String(row.id),
    source: String(row.source),
    title: String(row.title),
    url: String(row.url),
    summary: String(row.summary),
    author: String(row.author),
    score: Number(row.score),
    published_at: String(row.published_at),
    fetched_at: String(row.fetched_at),
  };
}

export interface TutorialTocEntry {
  href: string;
  label: string;
  isGroup?: boolean;
}

export interface CustomTutorialRow {
  id: string;
  slug: string;
  tag: string;
  title: string;
  slogan: string;
  subtitle: string;
  highlights: string[];
  toc: TutorialTocEntry[];
  body_html: string;
  url: string;
  pinned_at: string | null;
  created_at: string;
}

export function mapTutorialRow(row: Record<string, unknown>): CustomTutorialRow {
  let toc: TutorialTocEntry[] = [];
  if (typeof row.toc === "string") {
    try {
      const parsed = JSON.parse(row.toc);
      if (Array.isArray(parsed)) toc = parsed as TutorialTocEntry[];
    } catch {
      toc = [];
    }
  }
  return {
    id: String(row.id),
    slug: String(row.slug || ""),
    tag: String(row.tag),
    title: String(row.title),
    slogan: String(row.slogan),
    subtitle: String(row.subtitle || ""),
    highlights: parseJsonArray(row.highlights),
    toc,
    body_html: String(row.body_html || ""),
    url: String(row.url),
    pinned_at: row.pinned_at ? String(row.pinned_at) : null,
    created_at: String(row.created_at),
  };
}
