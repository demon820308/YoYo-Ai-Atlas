"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog, Drawer, useToast } from "@/components/admin/AdminUI";
import { adminFetch } from "@/lib/admin-client";

interface AdminTutorialItem {
  id: string;
  slug?: string;
  tag: string;
  title: string;
  slogan: string;
  highlights: string[];
  body_html?: string;
  url: string;
  pinned_at?: string | null;
  origin: "local" | "custom";
}

interface TutFormState {
  id?: string;
  title: string;
  tag: string;
  slogan: string;
  url: string;
  slug: string;
  highlights: string;
  body_html: string;
}

const EMPTY_TUT: TutFormState = {
  title: "",
  tag: "教程分享",
  slogan: "",
  url: "",
  slug: "",
  highlights: "",
  body_html: "",
};

export default function AdminTutorialsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<AdminTutorialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<TutFormState>(EMPTY_TUT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminTutorialItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminFetch<{ items: AdminTutorialItem[] }>("/api/tutorials");
      setItems(data.items || []);
    } catch (err) {
      notify(err instanceof Error ? err.message : "加载教程失败", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.tag.toLowerCase().includes(q) ||
        t.slogan.toLowerCase().includes(q)
    );
  }, [items, query]);

  function openCreate() {
    setForm(EMPTY_TUT);
    setDrawerOpen(true);
  }

  function openEdit(t: AdminTutorialItem) {
    setForm({
      id: t.id,
      title: t.title,
      tag: t.tag,
      slogan: t.slogan,
      url: t.url,
      slug: t.slug || "",
      highlights: (t.highlights || []).join("\n"),
      body_html: t.body_html || "",
    });
    setDrawerOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        tag: form.tag,
        slogan: form.slogan,
        url: form.url,
        slug: form.slug,
        highlights: form.highlights,
        body_html: form.body_html,
      };
      if (form.id) {
        await adminFetch(`/api/tutorials/${form.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        notify("教程已更新", "success");
      } else {
        await adminFetch("/api/tutorials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        notify("教程已发布", "success");
      }
      setDrawerOpen(false);
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "保存失败", "error");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/tutorials/${deleteTarget.id}`, { method: "DELETE" });
      notify(`已删除「${deleteTarget.title}」`, "success");
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "删除失败", "error");
    } finally {
      setDeleting(false);
    }
  }

  const pinnedCount = useMemo(() => items.filter((t) => t.pinned_at).length, [items]);

  async function togglePin(t: AdminTutorialItem) {
    try {
      await adminFetch(`/api/tutorials/${t.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !t.pinned_at }),
      });
      notify(t.pinned_at ? "已取消置顶" : "已置顶为推荐", "success");
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "操作失败", "error");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">教程与分享管理</h1>
          <p className="text-xs text-zinc-400">
            共 {items.length} 条 · 已置顶 {pinnedCount} / 3
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400"
        >
          + 发布教程
        </button>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜索标题、标签或副标题…"
        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
      />

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">加载中…</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 py-12 text-center text-sm text-zinc-500">
          没有匹配的教程
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {t.pinned_at && (
                    <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                      推荐
                    </span>
                  )}
                  <span className="truncate font-medium text-zinc-100">{t.title}</span>
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[11px] text-zinc-300">
                    {t.tag}
                  </span>
                  <span className="rounded bg-zinc-800/60 px-1.5 py-0.5 text-[11px] text-zinc-400">
                    {t.origin === "local" ? "站内长文" : "外链"}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-zinc-400">{t.slogan}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePin(t)}
                  className={`rounded-md border px-2.5 py-1 text-xs hover:bg-zinc-900 ${
                    t.pinned_at
                      ? "border-amber-500/40 text-amber-400"
                      : "border-zinc-800 text-zinc-300"
                  }`}
                >
                  {t.pinned_at ? "取消置顶" : "置顶"}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(t)}
                  className="rounded-md border border-zinc-800 px-2.5 py-1 text-xs text-emerald-400 hover:bg-zinc-900"
                >
                  编辑
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(t)}
                  className="rounded-md border border-zinc-800 px-2.5 py-1 text-xs text-rose-400 hover:bg-zinc-900"
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Drawer
        open={drawerOpen}
        title={form.id ? "编辑教程 / 分享" : "发布教程 / 分享"}
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">标题 *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">分类标签</label>
              <input
                value={form.tag}
                onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-400">一句话副标题</label>
            <input
              value={form.slogan}
              onChange={(e) => setForm((p) => ({ ...p, slogan: e.target.value }))}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">外链 URL（与正文二选一）</label>
              <input
                value={form.url}
                onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
                placeholder="https://..."
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">站内 Slug（可选）</label>
              <input
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                placeholder="flux-guide"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 font-mono text-xs text-zinc-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-400">要点列表（每行一条）</label>
            <textarea
              rows={3}
              value={form.highlights}
              onChange={(e) => setForm((p) => ({ ...p, highlights: e.target.value }))}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-400">站内长文 HTML（可选）</label>
            <textarea
              rows={6}
              value={form.body_html}
              onChange={(e) => setForm((p) => ({ ...p, body_html: e.target.value }))}
              placeholder="<p>正文内容…</p>"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-200"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              {saving ? "保存中…" : form.id ? "保存修改" : "立即发布"}
            </button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="确认删除教程？"
        description={`将永久移除「${deleteTarget?.title ?? ""}」。`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
