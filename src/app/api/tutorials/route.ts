import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { getDb, mapTutorialRow, PINNED_ORDER_SQL } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT id, slug, tag, title, slogan, subtitle, highlights, body_html, url, pinned_at, created_at FROM tutorials ${PINNED_ORDER_SQL}`
    )
    .all<Record<string, unknown>>();

  let items = results.map((row) => {
    const m = mapTutorialRow(row);
    return {
      id: m.id,
      slug: m.slug || undefined,
      tag: m.tag,
      title: m.title,
      slogan: m.slogan,
      subtitle: m.subtitle,
      highlights: m.highlights,
      body_html: m.body_html,
      url: m.url,
      pinned_at: m.pinned_at,
      origin: m.slug ? ("local" as const) : ("custom" as const),
    };
  });

  if (q) {
    items = items.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.tag.toLowerCase().includes(q) ||
        t.slogan.toLowerCase().includes(q) ||
        t.highlights.some((h) => h.toLowerCase().includes(q))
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
  const tag = String(body.tag || "教程分享").trim();
  const slogan = String(body.slogan || "").trim();
  const url = String(body.url || "").trim();
  const bodyHtml = String(body.body_html || "").trim();
  const slug = bodyHtml ? String(body.slug || `tut-${crypto.randomUUID().slice(0, 8)}`).trim() : "";
  const highlights = Array.isArray(body.highlights)
    ? body.highlights.map((h) => String(h).trim()).filter(Boolean)
    : String(body.highlights || "")
        .split(/\r?\n/)
        .map((h) => h.trim())
        .filter(Boolean);

  if (!title || (!url && !bodyHtml)) {
    return NextResponse.json({ error: "标题和链接（或正文）不能为空" }, { status: 400 });
  }

  const id = `tut-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const db = await getDb();

  await db
    .prepare(
      `INSERT INTO tutorials (id, slug, tag, title, slogan, subtitle, highlights, toc, body_html, url, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, ?)`
    )
    .bind(
      id,
      slug,
      tag,
      title,
      slogan || "精选教程与资源分享",
      slogan || "",
      JSON.stringify(highlights),
      bodyHtml,
      slug ? `/tutorials/${slug}` : url,
      now
    )
    .run();

  const created = await db
    .prepare("SELECT * FROM tutorials WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  return NextResponse.json({ item: created ? mapTutorialRow(created) : null }, { status: 201 });
}
