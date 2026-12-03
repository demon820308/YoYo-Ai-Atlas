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

    const nodeCount = await db
      .prepare("SELECT COUNT(*) as c FROM nodes")
      .first<{ c: number }>();
    if ((nodeCount?.c ?? 0) === 0) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO nodes (id, name, description, repo_url, install_cmd, version, tags, readme_snippet, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          "node-example-pack",
          "ComfyUI-Example-Utils",
          "示例自制节点包：提供常用图像批处理、尺寸对齐与提示词拼接节点。",
          "https://github.com/comfyanonymous/ComfyUI",
          "git clone https://github.com/comfyanonymous/ComfyUI custom_nodes/ComfyUI-Example-Utils",
          "v1.0.0",
          JSON.stringify(["工具", "批处理", "示例"]),
          "将仓库克隆到 ComfyUI/custom_nodes/ 目录后重启 ComfyUI 即可在节点菜单的 Utils 分类中找到。",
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
    created_at: String(row.created_at),
  };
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
    created_at: String(row.created_at),
  };
}
