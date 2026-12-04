"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { WorkflowRow } from "@/lib/db";

function WorkflowDetailContent() {
  const params = useParams<{ id: string }>();
  const [wf, setWf] = useState<WorkflowRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/workflows/${params.id}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ item?: WorkflowRow }>) : null))
      .then((data) => setWf(data?.item || null))
      .finally(() => setLoading(false));
  }, [params?.id]);

  async function copyJson() {
    if (!wf) return;
    await navigator.clipboard.writeText(wf.workflow_json);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (loading) {
    return <div className="py-12 text-center text-sm text-zinc-500">加载中…</div>;
  }

  if (!wf) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-sm text-zinc-400">未找到该工作流。</p>
        <Link href="/workflows" className="text-sm text-emerald-400 underline">
          返回工作流列表
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/workflows" className="text-xs text-zinc-500 hover:text-zinc-300">
            ← 返回工作流列表
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-zinc-100">{wf.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
            <span className="rounded bg-zinc-800 px-2 py-0.5 text-zinc-200">{wf.category}</span>
            <span>·</span>
            <span>{wf.node_count} 个节点</span>
            <span>·</span>
            <span>{wf.downloads} 次下载</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyJson}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-200 hover:border-zinc-500"
          >
            {copied ? "已复制 JSON" : "复制 JSON"}
          </button>
          <a
            href={`/api/workflows/${wf.id}/download`}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400"
          >
            下载 .json 文件
          </a>
        </div>
      </div>

      {/* 效果预览 / 图片入口 */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-zinc-200">
            效果预览{wf.images.length > 0 ? ` (${wf.images.length})` : ""}
          </h2>
          <Link
            href="/admin"
            className="text-xs text-emerald-400 hover:underline"
          >
            + 添加 / 管理图片
          </Link>
        </div>
        {wf.images.length > 0 ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {wf.images.map((src, idx) => (
              <a
                key={`${src}-${idx}`}
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${wf.title} 预览图 ${idx + 1}`}
                  className="h-auto max-h-[600px] w-full object-contain transition hover:scale-[1.02]"
                />
              </a>
            ))}
          </div>
        ) : (
          <div className="mt-3 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-800 bg-zinc-950/60 px-4 py-8 text-center">
            <p className="text-xs text-zinc-400">暂无效果预览图（已预留图片展示位）</p>
            <p className="mt-1 text-[11px] text-zinc-500">
              可在管理后台「内容管理」中上传本地图片或填入图片 URL
            </p>
          </div>
        )}
      </div>

      {/* 1. 工作流说明 */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-5">
        <h2 className="text-sm font-medium text-zinc-200">1. 工作流说明</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
          {wf.description}
        </p>
      </div>

      {/* 2. 原理剖析 */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-5">
        <h2 className="text-sm font-medium text-zinc-200">2. 原理剖析</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
          {wf.principle || "暂无原理剖析。"}
        </p>
      </div>

      {/* 3. 工作流下载 */}
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-medium text-zinc-100">3. 工作流下载</h2>
            <p className="mt-1 text-xs text-zinc-400">
              下载后直接拖入 ComfyUI 画布即可使用 · 共 {wf.node_count} 个节点 · 已下载 {wf.downloads} 次
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copyJson}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs text-zinc-200 hover:border-zinc-500"
            >
              {copied ? "已复制 JSON" : "复制 JSON"}
            </button>
            <a
              href={`/api/workflows/${wf.id}/download`}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-emerald-400"
            >
              下载 .json 文件
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WorkflowDetailPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-zinc-500">加载中…</div>}>
      <WorkflowDetailContent />
    </Suspense>
  );
}
