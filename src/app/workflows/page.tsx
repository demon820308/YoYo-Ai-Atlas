"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { WorkflowCategoryRow, WorkflowRow } from "@/lib/db";

const DEFAULT_CATEGORIES = ["文生图", "图生图", "视频生成", "其他"];

export default function WorkflowsPage() {
  const [items, setItems] = useState<WorkflowRow[]>([]);
  const [categories, setCategories] = useState<string[]>(["全部", ...DEFAULT_CATEGORIES]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("全部");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json() as Promise<{ items?: WorkflowCategoryRow[] }>)
      .then((data) => {
        if (data.items && data.items.length > 0) {
          setCategories(["全部", ...data.items.map((c) => c.name)]);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category !== "全部") params.set("category", category);

    setLoading(true);
    fetch(`/api/workflows?${params.toString()}`)
      .then((r) => r.json() as Promise<{ items?: WorkflowRow[] }>)
      .then((data) => setItems(data.items || []))
      .finally(() => setLoading(false));
  }, [q, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100">工作流分享</h1>
          <p className="mt-1 text-sm text-zinc-400">
            自动解析工作流节点与依赖，支持直接下载 JSON 导入 ComfyUI。
          </p>
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索标题、标签或节点名…"
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none sm:w-72"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              category === cat
                ? "bg-emerald-500 text-zinc-950"
                : "border border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">加载中…</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 p-10 text-center text-sm text-zinc-500">
          没有匹配的工作流。
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((wf) => (
            <div
              key={wf.id}
              className={`flex flex-col justify-between rounded-xl border p-5 ${
                wf.pinned_at
                  ? "border-amber-500/40 bg-zinc-900/50"
                  : "border-zinc-800/80 bg-zinc-900/30"
              }`}
            >
              <div>
                {wf.images && wf.images.length > 0 && (
                  <Link href={`/workflows/${wf.id}`} className="mb-3 block overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={wf.images[0]}
                      alt={wf.title}
                      className="h-40 w-full object-cover transition hover:scale-[1.02]"
                    />
                  </Link>
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    {wf.pinned_at && (
                      <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                        推荐
                      </span>
                    )}
                    <Link
                      href={`/workflows/${wf.id}`}
                      className="text-base font-medium text-zinc-100 hover:text-emerald-400"
                    >
                      {wf.title}
                    </Link>
                  </div>
                  <span className="shrink-0 rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                    {wf.category}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                  {wf.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {wf.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-400"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-800/60 pt-3 text-xs">
                <span className="text-zinc-500">
                  {wf.node_count} 节点 · {wf.downloads} 下载
                </span>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/workflows/${wf.id}`}
                    className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-300 hover:border-zinc-500"
                  >
                    详情
                  </Link>
                  <a
                    href={`/api/workflows/${wf.id}/download`}
                    className="rounded-md bg-emerald-500/15 px-2.5 py-1 font-medium text-emerald-400 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25"
                  >
                    下载 JSON
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
