import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { syncComfyRegistryNodes } from "@/lib/comfy-registry";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "未登录或管理会话已过期" }, { status: 401 });
  }

  const db = await getDb();
  const result = await syncComfyRegistryNodes(db, { force: true });
  if (!result.synced) {
    return NextResponse.json(
      { error: result.error || "同步 Comfy Registry 失败" },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    total: result.total,
    inserted: result.inserted,
  });
}
