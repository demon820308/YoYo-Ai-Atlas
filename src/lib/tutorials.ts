export interface TutorialItem {
  id: string;
  slug?: string;
  tag: string;
  title: string;
  slogan: string;
  highlights: string[];
  url: string;
  pinned_at?: string | null;
  origin: "cloudflare" | "custom";
}

export interface CourseTocItem {
  href: string;
  label: string;
  isGroup?: boolean;
}

export interface CourseDetail {
  slug: string;
  title: string;
  subtitle: string;
  toc: CourseTocItem[];
  bodyHtml: string;
  sourceUrl: string;
}

const REMOTE_ORIGIN = "https://yoyo.ipanic.bond/";

const FALLBACK_COURSES: TutorialItem[] = [
  {
    id: "cf-minimax-h3",
    slug: "minimax-h3",
    tag: "视频 · MiniMax H3",
    title: "MiniMax H3 教程",
    slogan: "学会写 MiniMax H3 提示词",
    highlights: [
      "五种模式：T2VA / I2VA / FL2VA / L2VA / Ref2VA",
      "基础三段与 Ref2VA 六段，逐步成稿演示",
      "运镜、台词、声音的写法与改稿课",
      "11 课 + 练习区，英文成稿带中文对照",
    ],
    url: "https://yoyo.ipanic.bond/minimax-h3/",
    origin: "cloudflare",
  },
  {
    id: "cf-higgsfield",
    slug: "higgsfield",
    tag: "视频 · Higgsfield",
    title: "Higgsfield 提示词教程",
    slogan: "把想法，写成镜头",
    highlights: [
      "先选引擎：Seedance、Kling、Cinema Studio 与 H3",
      "MCSLA 五层公式与只写能看见的",
      "运镜、视场、表演五支柱与因果链",
      "15 课 + 练习区，导读先解剖一条差稿",
    ],
    url: "https://yoyo.ipanic.bond/higgsfield/",
    origin: "cloudflare",
  },
  {
    id: "cf-midjourney",
    slug: "midjourney",
    tag: "图像 · Midjourney",
    title: "Midjourney 教程",
    slogan: "从第一张图到稳定出好图",
    highlights: [
      "先跑通一张图，再学六段公式",
      "参数大全、五套配方与参考图系统",
      "角色一致性、精修流水线与 V1 视频",
      "12 课 + 实战工作流与排错表",
    ],
    url: "https://yoyo.ipanic.bond/midjourney/",
    origin: "cloudflare",
  },
  {
    id: "cf-cinedance-lira-acting",
    slug: "cinedance-lira-acting",
    tag: "综合 · 图像 × 导演 × 表演",
    title: "CineDance × LIRA × 表演教程",
    slogan: "从出图、导镜头，到演人物",
    highlights: [
      "LIRA：模型路由、资产图与外科式改图",
      "CineDance：空间锁、视场角、物理与灯光",
      "表演系统：主档案、眼部生活与坏表演图鉴",
      "三套合用的七步生产流程与速查卡",
    ],
    url: "https://yoyo.ipanic.bond/cinedance-lira-acting/",
    origin: "cloudflare",
  },
];

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export function parseCloudflareTutorialsHtml(html: string): TutorialItem[] {
  const cards = html.match(/<div class="card">[\s\S]*?<a class="btn"[\s\S]*?<\/a>\s*<\/div>/g) || [];
  const items: TutorialItem[] = [];

  for (const card of cards) {
    const tag = stripTags(card.match(/<div class="tag">([\s\S]*?)<\/div>/)?.[1] || "");
    const title = stripTags(card.match(/<h2>([\s\S]*?)<\/h2>/)?.[1] || "");
    const slogan = stripTags(card.match(/<div class="slogan">([\s\S]*?)<\/div>/)?.[1] || "");
    const href = card.match(/<a class="btn" href="([^"]+)"/)?.[1] || "";
    const liMatches = card.match(/<li>([\s\S]*?)<\/li>/g) || [];
    const highlights = liMatches.map((li) => stripTags(li)).filter(Boolean);

    if (!title || !href) continue;
    const url = new URL(href, REMOTE_ORIGIN).toString();
    const slug = href.replace(/[^a-zA-Z0-9-]+/g, "-").replace(/^-|-$/g, "") || title;

    items.push({
      id: `cf-${slug}`,
      slug,
      tag: tag || "教程",
      title,
      slogan,
      highlights,
      url,
      origin: "cloudflare",
    });
  }

  return items;
}

export async function fetchCloudflareTutorials(): Promise<{
  items: TutorialItem[];
  live: boolean;
}> {
  try {
    const res = await fetch(REMOTE_ORIGIN, {
      headers: { "User-Agent": "YoYo-Ai-Atlas/1.0" },
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const parsed = parseCloudflareTutorialsHtml(html);
    if (parsed.length > 0) {
      return { items: parsed, live: true };
    }
  } catch {
    // Fallback to cached snapshot if Cloudflare origin is unreachable
  }
  return { items: FALLBACK_COURSES, live: false };
}

const ALLOWED_SLUGS = new Set([
  "minimax-h3",
  "higgsfield",
  "midjourney",
  "cinedance-lira-acting",
]);

function extractBalancedTag(html: string, startRegex: RegExp, tagName: string): string {
  const match = startRegex.exec(html);
  if (!match) return "";
  let depth = 0;
  const openRe = new RegExp(`<${tagName}\\b`, "gi");
  const closeRe = new RegExp(`</${tagName}>`, "gi");
  let pos = match.index;

  while (pos < html.length) {
    openRe.lastIndex = pos;
    closeRe.lastIndex = pos;
    const nextOpen = openRe.exec(html);
    const nextClose = closeRe.exec(html);
    if (!nextClose) break;
    if (nextOpen && nextOpen.index < nextClose.index) {
      depth += 1;
      pos = nextOpen.index + nextOpen[0].length;
    } else {
      depth -= 1;
      pos = nextClose.index + nextClose[0].length;
      if (depth === 0) {
        return html.slice(match.index, pos);
      }
    }
  }
  return "";
}

export async function fetchCourseDetail(slug: string): Promise<CourseDetail | null> {
  if (!ALLOWED_SLUGS.has(slug)) return null;

  const sourceUrl = `${REMOTE_ORIGIN}${slug}/`;
  const res = await fetch(sourceUrl, {
    headers: { "User-Agent": "YoYo-Ai-Atlas/1.0" },
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
  });
  if (!res.ok) return null;

  const rawHtml = await res.text();
  // Strip sitebar, inline scripts, and styles
  const cleaned = rawHtml
    .replace(/<nav id="sitebar"[\s\S]*?<\/nav>/gi, "")
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "");

  const title = stripTags(cleaned.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || slug);
  const subtitle = stripTags(
    cleaned.match(/<div class="sub">([\s\S]*?)<\/div>/i)?.[1] ||
      cleaned.match(/<p class="lede">([\s\S]*?)<\/p>/i)?.[1] ||
      ""
  );

  // Parse TOC from aside.toc or nav.topnav
  const tocBlock =
    extractBalancedTag(cleaned, /<aside class="toc"[^>]*>/i, "aside") ||
    extractBalancedTag(cleaned, /<nav class="topnav"[^>]*>/i, "nav");

  const toc: CourseTocItem[] = [];
  const tocTokenRe = /<(a|p)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  let tok: RegExpExecArray | null;
  while ((tok = tocTokenRe.exec(tocBlock)) !== null) {
    const tag = tok[1].toLowerCase();
    const attrs = tok[2];
    const label = stripTags(tok[3]);
    if (!label) continue;
    if (tag === "p" && /class="grp"/i.test(attrs)) {
      toc.push({ href: "", label, isGroup: true });
    } else if (tag === "a") {
      const href = attrs.match(/href="([^"]+)"/i)?.[1] || "";
      if (href.startsWith("#")) {
        toc.push({ href, label });
      }
    }
  }

  // Extract main content: <main>...</main> or <div class="wrap">...</div>
  let bodyHtml = extractBalancedTag(cleaned, /<main\b[^>]*>/i, "main");
  if (!bodyHtml) {
    bodyHtml = extractBalancedTag(cleaned, /<div class="wrap"[^>]*>/i, "div");
    // Remove duplicate header.hero inside .wrap since we render our own unified header
    bodyHtml = bodyHtml.replace(/<header class="hero"[\s\S]*?<\/header>/i, "");
  }

  // Remove any top-level back-to-index links pointing to ../
  bodyHtml = bodyHtml.replace(/href="\.\.\//g, 'href="/tutorials/');

  return {
    slug,
    title,
    subtitle,
    toc,
    bodyHtml,
    sourceUrl,
  };
}
