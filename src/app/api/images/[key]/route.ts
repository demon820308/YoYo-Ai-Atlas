import { NextRequest, NextResponse } from "next/server";
import { getBucket } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  const decodedKey = decodeURIComponent(key);
  const bucket = await getBucket();
  const obj = await bucket.get(decodedKey);

  if (!obj) {
    return NextResponse.json({ error: "图片不存在" }, { status: 404 });
  }

  const headers = new Headers();
  headers.set("Content-Type", obj.httpMetadata?.contentType || "image/png");
  headers.set("Cache-Control", obj.httpMetadata?.cacheControl || "public, max-age=31536000, immutable");
  if (obj.etag) {
    headers.set("ETag", obj.etag);
  }

  return new NextResponse(obj.body, { status: 200, headers });
}
