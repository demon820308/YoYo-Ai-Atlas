import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { getDb, mapWorkflowRow } from "@/lib/db";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "未登录或管理会话已过期" }, { status: 401 });
  }

  const db = await getDb();
  const [wfAgg, nodeCount, skillCount, tutCount, newsCount, topWfs, syncLogs] = await Promise.all([
    db
      .prepare("SELECT COUNT(*) as count, COALESCE(SUM(downloads), 0) as downloads FROM workflows")
      .first<{ count: number; downloads: number }>(),
    db.prepare("SELECT COUNT(*) as count FROM nodes").first<{ count: number }>(),
    db.prepare("SELECT COUNT(*) as count FROM skills").first<{ count: number }>(),
    db.prepare("SELECT COUNT(*) as count FROM tutorials").first<{ count: number }>(),
    db.prepare("SELECT COUNT(*) as count FROM news_items").first<{ count: number }>(),
    db
      .prepare("SELECT * FROM workflows ORDER BY downloads DESC, created_at DESC LIMIT 5")
      .all<Record<string, unknown>>(),
    db
      .prepare("SELECT * FROM sync_logs WHERE id != 'nodes-registry-sync' ORDER BY created_at DESC LIMIT 10")
      .all<Record<string, unknown>>(),
  ]);

  return NextResponse.json({
    counts: {
      workflows: wfAgg?.count ?? 0,
      downloads: wfAgg?.downloads ?? 0,
      nodes: nodeCount?.count ?? 0,
      skills: skillCount?.count ?? 0,
      tutorials: tutCount?.count ?? 0,
      news: newsCount?.count ?? 0,
    },
    topWorkflows: topWfs.results.map(mapWorkflowRow),
    syncLogs: syncLogs.results.map((row) => {
      let sources = [];
      try {
        sources = JSON.parse(String(row.sources_json || "[]"));
      } catch {
        sources = [];
      }
      return {
        id: String(row.id),
        inserted_or_updated: Number(row.inserted_or_updated ?? 0),
        sources,
        created_at: String(row.created_at),
      };
    }),
  });
}
