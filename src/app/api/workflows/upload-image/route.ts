import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/auth";
import { getBucket } from "@/lib/db";

const ALLOWED_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const MAX_BYTES = 10 * 1024 * 1024;

function getExt(filename: string): string {
  const dot = filename.lastIndexOf(".");
  if (dot === -1) return ".png";
  return filename.slice(dot).toLowerCase();
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "未登录或管理会话已过期" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "请使用 multipart/form-data 上传文件" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "缺少 file 字段" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "图片大小不能超过 10MB" }, { status: 400 });
  }

  const ext = getExt(file.name);
  if (!ALLOWED_EXTS.has(ext)) {
    return NextResponse.json({ error: "仅支持 png/jpg/jpeg/webp/gif 图片" }, { status: 400 });
  }

  const key = `workflow-images/${crypto.randomUUID().slice(0, 12)}${ext}`;
  const bucket = await getBucket();
  await bucket.put(key, await file.arrayBuffer(), {
    httpMetadata: {
      contentType: file.type || "image/png",
      cacheControl: "public, max-age=31536000, immutable",
    },
  });

  return NextResponse.json({ url: `/api/images/${encodeURIComponent(key)}` }, { status: 201 });
}
