"use client";

import { useEffect, useState } from "react";
import type { NewsRow } from "@/lib/db";

const SOURCES = [
  { id: "all", label: "全部来源" },
  { id: "reddit", label: "Reddit (r/comfyui)" },
  { id: "civitai", label: "Civitai" },
];

export default function NewsPage() {
  const [items, setItems] = useState<NewsRow[]>([]);
  const [source, setSource] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (source !== "all") params.set("source", source);
    if (q.trim()) params.set("q", q.trim());

    setLoading(true);
    fetch(`/api/news?${params.toString()}`)
      .then((r) => r.json() as Promise<{ items?: NewsRow[] }>)
      .then((data) => setItems(data.items || []))
      .finally(() => setLoading(false));
  }, [source, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100">ComfyUI 最新动态</h1>
          <p className="mt-1 text-sm text-zinc-400">
            自动收集 Reddit r/comfyui 热门讨论与 Civitai 最新 ComfyUI 资源。
          </p>
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索动态标题或作者…"
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none sm:w-72"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {SOURCES.map((s) => (
          <button
            key={s.id}
            onClick={() => setSource(s.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              source === s.id
                ? "bg-emerald-500 text-zinc-950"
                : "border border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">加载中…</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 p-10 text-center text-sm text-zinc-500">
          暂无动态记录。可在「管理后台」触发一次自动收集。
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="block rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4 transition hover:border-zinc-700 hover:bg-zinc-900/60"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono uppercase text-emerald-400">
                    {item.source}
                  </span>
                  <span className="text-zinc-500">@{item.author}</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-500">
                  <span>▲ {item.score}</span>
                  <span>{new Date(item.published_at).toLocaleDateString("zh-CN")}</span>
                </div>
              </div>
              <h2 className="mt-2 text-base font-medium text-zinc-100">{item.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{item.summary}</p>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
