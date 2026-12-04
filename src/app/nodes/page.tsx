"use client";

import { useEffect, useState } from "react";
import type { NodeRow } from "@/lib/db";

export default function NodesPage() {
  const [items, setItems] = useState<NodeRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());

    setLoading(true);
    fetch(`/api/nodes?${params.toString()}`)
      .then((r) => r.json() as Promise<{ items?: NodeRow[] }>)
      .then((data) => setItems(data.items || []))
      .finally(() => setLoading(false));
  }, [q]);

  async function copyCmd(id: string, cmd: string) {
    await navigator.clipboard.writeText(cmd);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100">自制节点分享</h1>
          <p className="mt-1 text-sm text-zinc-400">
            自定义 ComfyUI Custom Nodes，提供安装命令与使用说明。
          </p>
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索节点名称或标签…"
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none sm:w-72"
        />
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">加载中…</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 p-10 text-center text-sm text-zinc-500">
          暂无自制节点。
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((node) => (
            <div
              key={node.id}
              className={`rounded-xl border p-5 space-y-3 ${
                node.pinned_at
                  ? "border-amber-500/40 bg-zinc-900/50"
                  : "border-zinc-800/80 bg-zinc-900/30"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  {node.pinned_at && (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                      推荐
                    </span>
                  )}
                  <h2 className="text-lg font-medium text-zinc-100">{node.name}</h2>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-xs text-emerald-400">
                    {node.version}
                  </span>
                </div>
                <a
                  href={node.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-zinc-300 underline decoration-zinc-700 hover:text-emerald-400"
                >
                  打开仓库 / 下载 ↗
                </a>
              </div>

              <p className="text-sm text-zinc-300">{node.description}</p>

              <div className="flex items-start justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5">
                <code className="overflow-x-auto whitespace-pre font-mono text-xs leading-relaxed text-zinc-300">
                  {node.install_cmd}
                </code>
                <button
                  onClick={() => copyCmd(node.id, node.install_cmd)}
                  className="shrink-0 rounded bg-zinc-800 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
                >
                  {copiedId === node.id ? "已复制" : "复制命令"}
                </button>
              </div>

              <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-400">
                {node.readme_snippet}
              </p>

              {node.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {node.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-400"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
