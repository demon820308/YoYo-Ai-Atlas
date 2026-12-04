"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useToast } from "@/components/admin/AdminUI";
import { adminFetch } from "@/lib/admin-client";
import type { WorkflowRow } from "@/lib/db";

interface StatsResponse {
  counts: {
    workflows: number;
    downloads: number;
    nodes: number;
    skills: number;
    tutorials: number;
    news: number;
  };
  topWorkflows: WorkflowRow[];
  syncLogs: Array<{
    id: string;
    inserted_or_updated: number;
    sources: Array<{ source: string; ok: boolean; count: number; error?: string }>;
    created_at: string;
  }>;
}

export default function AdminDashboardPage() {
  const { notify } = useToast();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch<StatsResponse>("/api/admin/stats")
      .then(setStats)
      .catch((err) => notify(err instanceof Error ? err.message : "加载统计失败", "error"))
      .finally(() => setLoading(false));
  }, [notify]);

  const cards = [
    { label: "工作流", value: stats?.counts.workflows ?? "—", href: "/admin/workflows" },
    { label: "累计下载", value: stats?.counts.downloads ?? "—", href: "/admin/workflows" },
    { label: "自制节点", value: stats?.counts.nodes ?? "—", href: "/admin/nodes" },
    { label: "自制 Skill", value: stats?.counts.skills ?? "—", href: "/admin/skills" },
    { label: "教程 / 分享", value: stats?.counts.tutorials ?? "—", href: "/admin/tutorials" },
    { label: "社区资讯", value: stats?.counts.news ?? "—", href: "/admin/news" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">概览看板</h1>
          <p className="text-xs text-zinc-400">站点内容资产与近期同步状态</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/workflows"
            className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-sm font-medium text-zinc-950 hover:bg-emerald-400"
          >
            + 管理工作流
          </Link>
          <Link
            href="/admin/news"
            className="rounded-lg border border-zinc-800 px-3.5 py-1.5 text-sm text-zinc-200 hover:bg-zinc-900"
          >
            资讯同步
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4 transition hover:border-zinc-700"
          >
            <div className="text-xs text-zinc-400">{c.label}</div>
            <div className="mt-1.5 text-2xl font-semibold text-zinc-100">
              {loading ? "…" : c.value}
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-5">
          <h2 className="text-sm font-medium text-zinc-200">热门下载工作流 Top 5</h2>
          <div className="mt-3 space-y-2">
            {!loading && (stats?.topWorkflows.length ?? 0) === 0 && (
              <p className="text-xs text-zinc-500">暂无工作流数据</p>
            )}
            {stats?.topWorkflows.map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800/70 bg-zinc-950/60 px-3 py-2 text-sm"
              >
                <div className="min-w-0">
                  <Link
                    href={`/workflows/${w.id}`}
                    className="block truncate font-medium text-zinc-200 hover:text-emerald-400"
                  >
                    {w.title}
                  </Link>
                  <div className="text-xs text-zinc-500">
                    {w.category} · {w.node_count} 节点
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs text-emerald-400">
                  {w.downloads} 次下载
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-5">
          <h2 className="text-sm font-medium text-zinc-200">最近资讯同步记录</h2>
          <div className="mt-3 space-y-2">
            {!loading && (stats?.syncLogs.length ?? 0) === 0 && (
              <p className="text-xs text-zinc-500">暂无同步记录，前往「资讯同步」触发一次抓取。</p>
            )}
            {stats?.syncLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-zinc-800/70 bg-zinc-950/60 px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between text-zinc-300">
                  <span>写入/更新 {log.inserted_or_updated} 条</span>
                  <span className="text-zinc-500">
                    {new Date(log.created_at).toLocaleString("zh-CN")}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
                  {log.sources.map((s) => (
                    <span
                      key={s.source}
                      className={s.ok ? "text-emerald-400" : "text-rose-400"}
                    >
                      {s.source}: {s.ok ? `${s.count} 条` : s.error}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
