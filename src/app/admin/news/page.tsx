"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog, useToast } from "@/components/admin/AdminUI";
import { adminFetch } from "@/lib/admin-client";
import type { SyncResult } from "@/lib/collectors";
import type { NewsRow } from "@/lib/db";

export default function AdminNewsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<NewsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [sourceFilter, setSourceFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<NewsRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminFetch<{ items: NewsRow[] }>("/api/news");
      setItems(data.items || []);
    } catch (err) {
      notify(err instanceof Error ? err.message : "加载资讯失败", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((n) => {
      if (sourceFilter !== "all" && n.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.author.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q)
      );
    });
  }, [items, sourceFilter, query]);

  async function triggerSync() {
    setSyncing(true);
    setSyncResult(null);
    try {
      const data = await adminFetch<SyncResult>("/api/news/sync", { method: "POST" });
      setSyncResult(data);
      notify(`同步完成：写入/更新 ${data.insertedOrUpdated} 条`, "success");
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "同步失败", "error");
    } finally {
      setSyncing(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/news/${deleteTarget.id}`, { method: "DELETE" });
      notify("已删除该条资讯", "success");
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "删除失败", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">资讯收集与管理</h1>
          <p className="text-xs text-zinc-400">
            从 Reddit (r/comfyui) 与 Civitai 同步动态至 D1 数据库
          </p>
        </div>
        <button
          type="button"
          onClick={triggerSync}
          disabled={syncing}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
        >
          {syncing ? "正在同步…" : "立即同步最新动态"}
        </button>
      </div>

      {syncResult && (
        <div className="grid gap-2 sm:grid-cols-2">
          {syncResult.sources.map((s) => (
            <div
              key={s.source}
              className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 px-3.5 py-2 text-xs"
            >
              <span className="font-mono uppercase text-zinc-200">{s.source}</span>
              {s.ok ? (
                <span className="text-emerald-400">成功 · {s.count} 条</span>
              ) : (
                <span className="text-rose-400">失败 · {s.error}</span>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索标题、作者或摘要…"
          className="min-w-[220px] flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
        />
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
        >
          <option value="all">全部来源</option>
          <option value="reddit">Reddit</option>
          <option value="civitai">Civitai</option>
        </select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">加载中…</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 py-12 text-center text-sm text-zinc-500">
          暂无资讯数据
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((n) => (
            <div
              key={n.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-3.5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-zinc-300">
                    {n.source}
                  </span>
                  <span className="truncate text-sm font-medium text-zinc-100">{n.title}</span>
                </div>
                <div className="mt-1 text-xs text-zinc-500">
                  {n.author} · 热度 {n.score} · {new Date(n.published_at).toLocaleDateString("zh-CN")}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border border-zinc-800 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-900"
                >
                  原文
                </a>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(n)}
                  className="rounded-md border border-zinc-800 px-2.5 py-1 text-xs text-rose-400 hover:bg-zinc-900"
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="确认删除资讯？"
        description={`将从数据库移除「${deleteTarget?.title ?? ""}」。`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
