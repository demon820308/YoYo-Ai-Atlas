import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { getDb, mapTutorialRow, resolvePinnedUpdate } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await getDb();
  const row = await db
    .prepare("SELECT * FROM tutorials WHERE slug = ? OR id = ? LIMIT 1")
    .bind(id, id)
    .first<Record<string, unknown>>();

  if (!row) {
    return NextResponse.json({ error: "未找到该教程" }, { status: 404 });
  }

  const item = mapTutorialRow(row);
  return NextResponse.json({
    item: {
      slug: item.slug || item.id,
      title: item.title,
      subtitle: item.subtitle || item.slogan,
      toc: item.toc,
      bodyHtml: item.body_html,
      sourceUrl: item.url,
    },
  });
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
    .prepare("SELECT * FROM tutorials WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) {
    return NextResponse.json({ error: "教程不存在" }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求体必须是 JSON" }, { status: 400 });
  }

  const current = mapTutorialRow(existing);
  const title = typeof body.title === "string" && body.title.trim() ? body.title.trim() : current.title;
  const tag = typeof body.tag === "string" && body.tag.trim() ? body.tag.trim() : current.tag;
  const slogan = typeof body.slogan === "string" ? body.slogan.trim() : current.slogan;
  const bodyHtml = typeof body.body_html === "string" ? body.body_html.trim() : current.body_html;
  const slug =
    typeof body.slug === "string"
      ? body.slug.trim()
      : bodyHtml
        ? current.slug || `tut-${id.slice(4)}`
        : "";
  const url =
    typeof body.url === "string" && body.url.trim()
      ? body.url.trim()
      : slug
        ? `/tutorials/${slug}`
        : current.url;
  const highlights = Array.isArray(body.highlights)
    ? body.highlights.map((h) => String(h).trim()).filter(Boolean)
    : typeof body.highlights === "string"
      ? body.highlights
          .split(/\r?\n/)
          .map((h) => h.trim())
          .filter(Boolean)
      : current.highlights;

  const pinRes = await resolvePinnedUpdate(db, "tutorials", current.pinned_at, body.pinned);
  if (!pinRes.ok) {
    return NextResponse.json({ error: pinRes.error }, { status: 400 });
  }

  await db
    .prepare(
      `UPDATE tutorials
       SET slug = ?, tag = ?, title = ?, slogan = ?, subtitle = ?, highlights = ?, body_html = ?, url = ?, pinned_at = ?
       WHERE id = ?`
    )
    .bind(
      slug,
      tag,
      title,
      slogan,
      slogan,
      JSON.stringify(highlights),
      bodyHtml,
      url,
      pinRes.pinned_at,
      id
    )
    .run();

  const updated = await db
    .prepare("SELECT * FROM tutorials WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  return NextResponse.json({ item: updated ? mapTutorialRow(updated) : null });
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
  const res = await db.prepare("DELETE FROM tutorials WHERE id = ?").bind(id).run();
  if ((res.meta?.changes ?? 0) === 0) {
    return NextResponse.json({ error: "教程不存在" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
