"use client";

import { useEffect, useState } from "react";
import type { SkillRow } from "@/lib/db";

export default function SkillsPage() {
  const [items, setItems] = useState<SkillRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    let cancelled = false;

    fetch(`/api/skills?${params.toString()}`)
      .then((r) => r.json() as Promise<{ items?: SkillRow[] }>)
      .then((data) => {
        if (!cancelled) setItems(data.items || []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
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
          <h1 className="text-2xl font-semibold text-zinc-100">自制 Skill 分享</h1>
          <p className="mt-1 text-sm text-zinc-400">
            托管在 GitHub 的自制 AI Agent Skills，提供一键安装命令与使用说明。
          </p>
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索 Skill 名称或标签…"
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none sm:w-72"
        />
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">加载中…</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 p-10 text-center text-sm text-zinc-500">
          暂无自制 Skill。
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((skill) => (
            <div
              key={skill.id}
              className={`rounded-xl border p-5 space-y-3 ${
                skill.pinned_at
                  ? "border-amber-500/40 bg-zinc-900/50"
                  : "border-zinc-800/80 bg-zinc-900/30"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  {skill.pinned_at && (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                      推荐
                    </span>
                  )}
                  <h2 className="text-lg font-medium text-zinc-100">{skill.name}</h2>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-xs text-emerald-400">
                    {skill.version}
                  </span>
                </div>
                <a
                  href={skill.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-zinc-300 underline decoration-zinc-700 hover:text-emerald-400"
                >
                  打开 GitHub 仓库 ↗
                </a>
              </div>

              <p className="text-sm text-zinc-300">{skill.description}</p>

              <div className="flex items-start justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5">
                <code className="overflow-x-auto whitespace-pre font-mono text-xs leading-relaxed text-zinc-300">
                  {skill.install_cmd}
                </code>
                <button
                  onClick={() => copyCmd(skill.id, skill.install_cmd)}
                  className="shrink-0 rounded bg-zinc-800 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
                >
                  {copiedId === skill.id ? "已复制" : "复制命令"}
                </button>
              </div>

              <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-400">
                {skill.readme_snippet}
              </p>

              {skill.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {skill.tags.map((tag) => (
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
