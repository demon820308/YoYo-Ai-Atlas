import { getDb } from "./db";

export interface CollectedNewsItem {
  id: string;
  source: "reddit" | "civitai";
  title: string;
  url: string;
  summary: string;
  author: string;
  score: number;
  published_at: string;
}

export interface SyncResult {
  insertedOrUpdated: number;
  sources: {
    source: string;
    ok: boolean;
    count: number;
    error?: string;
  }[];
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function truncate(text: string, max = 220): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

async function fetchRedditComfyUI(): Promise<CollectedNewsItem[]> {
  const res = await fetch("https://www.reddit.com/r/comfyui/hot.json?limit=15", {
    headers: { "User-Agent": "YoYo-Ai-Atlas-Collector/1.0" },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Reddit HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    data?: { children?: Array<{ data?: Record<string, unknown> }> };
  };
  const children = json.data?.children ?? [];
  const items: CollectedNewsItem[] = [];

  for (const child of children) {
    const d = child.data;
    if (!d || d.stickied) continue;
    const id = String(d.id || "");
    const title = String(d.title || "").trim();
    if (!id || !title) continue;
    const permalink = String(d.permalink || "");
    const url = permalink ? `https://www.reddit.com${permalink}` : String(d.url || "");
    const selftext = String(d.selftext || "").trim();
    const createdUtc = Number(d.created_utc || 0);

    items.push({
      id: `reddit-${id}`,
      source: "reddit",
      title,
      url,
      summary: truncate(selftext || `r/comfyui 热门讨论 · ${String(d.link_flair_text || "社区分享")}`),
      author: String(d.author || "unknown"),
      score: Number(d.score || 0),
      published_at: createdUtc ? new Date(createdUtc * 1000).toISOString() : new Date().toISOString(),
    });
  }

  return items;
}

async function fetchCivitaiComfyUI(): Promise<CollectedNewsItem[]> {
  const res = await fetch(
    "https://civitai.com/api/v1/models?tag=comfyui&sort=Newest&limit=12",
    {
      headers: { "User-Agent": "YoYo-Ai-Atlas-Collector/1.0" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Civitai HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    items?: Array<Record<string, unknown>>;
  };
  const rawItems = json.items ?? [];
  const items: CollectedNewsItem[] = [];

  for (const m of rawItems) {
    const id = String(m.id || "");
    const name = String(m.name || "").trim();
    if (!id || !name) continue;
    const creator = (m.creator as Record<string, unknown> | undefined)?.username;
    const stats = m.stats as Record<string, unknown> | undefined;
    const desc = typeof m.description === "string" ? stripHtml(m.description) : "";
    const type = String(m.type || "Resource");

    items.push({
      id: `civitai-${id}`,
      source: "civitai",
      title: `[${type}] ${name}`,
      url: `https://civitai.com/models/${id}`,
      summary: truncate(desc || `Civitai 最新 ComfyUI 相关资源 (${type})`),
      author: String(creator || "Civitai"),
      score: Number(stats?.thumbsUpCount || 0),
      published_at: String(m.publishedAt || m.createdAt || new Date().toISOString()),
    });
  }

  return items;
}

export async function syncComfyNews(): Promise<SyncResult> {
  const collectors: Array<{ name: string; fn: () => Promise<CollectedNewsItem[]> }> = [
    { name: "reddit", fn: fetchRedditComfyUI },
    { name: "civitai", fn: fetchCivitaiComfyUI },
  ];

  const settled = await Promise.allSettled(collectors.map((c) => c.fn()));
  const db = await getDb();
  const now = new Date().toISOString();

  const upsert = db.prepare(`
    INSERT INTO news_items (id, source, title, url, summary, author, score, published_at, fetched_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      url = excluded.url,
      summary = excluded.summary,
      score = excluded.score,
      fetched_at = excluded.fetched_at
  `);

  let total = 0;
  const sources: SyncResult["sources"] = [];
  const statements: D1PreparedStatement[] = [];

  settled.forEach((result, idx) => {
    const name = collectors[idx].name;
    if (result.status === "fulfilled") {
      for (const item of result.value) {
        statements.push(
          upsert.bind(
            item.id,
            item.source,
            item.title,
            item.url,
            item.summary,
            item.author,
            item.score,
            item.published_at,
            now
          )
        );
        total += 1;
      }
      sources.push({ source: name, ok: true, count: result.value.length });
    } else {
      const msg = result.reason instanceof Error ? result.reason.message : String(result.reason);
      sources.push({ source: name, ok: false, count: 0, error: msg });
    }
  });

  if (statements.length > 0) {
    await db.batch(statements);
  }

  await db
    .prepare(
      "INSERT INTO sync_logs (id, inserted_or_updated, sources_json, created_at) VALUES (?, ?, ?, ?)"
    )
    .bind(`sync-${crypto.randomUUID().slice(0, 8)}`, total, JSON.stringify(sources), now)
    .run();

  return { insertedOrUpdated: total, sources };
}
