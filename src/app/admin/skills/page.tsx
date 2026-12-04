"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog, Drawer, useToast } from "@/components/admin/AdminUI";
import { adminFetch } from "@/lib/admin-client";
import type { SkillRow } from "@/lib/db";

interface SkillFormState {
  id?: string;
  name: string;
  version: string;
  repo_url: string;
  install_cmd: string;
  tags: string;
  description: string;
  readme_snippet: string;
}

const EMPTY_SKILL: SkillFormState = {
  name: "",
  version: "",
  repo_url: "",
  install_cmd: "",
  tags: "",
  description: "",
  readme_snippet: "",
};

export default function AdminSkillsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<SkillRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<SkillFormState>(EMPTY_SKILL);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SkillRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      const data = await adminFetch<{ items: SkillRow[] }>("/api/skills");
      setItems(data.items || []);
    } catch (err) {
      notify(err instanceof Error ? err.message : "加载 Skill 失败", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let cancelled = false;
    adminFetch<{ items: SkillRow[] }>("/api/skills")
      .then((data) => {
        if (!cancelled) setItems(data.items || []);
      })
      .catch((err) => {
        if (!cancelled) notify(err instanceof Error ? err.message : "加载 Skill 失败", "error");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [notify]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [items, query]);

  function openCreate() {
    setForm(EMPTY_SKILL);
    setDrawerOpen(true);
  }

  function openEdit(s: SkillRow) {
    setForm({
      id: s.id,
      name: s.name,
      version: s.version,
      repo_url: s.repo_url,
      install_cmd: s.install_cmd,
      tags: s.tags.join(", "),
      description: s.description,
      readme_snippet: s.readme_snippet,
    });
    setDrawerOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        version: form.version,
        repo_url: form.repo_url,
        install_cmd: form.install_cmd,
        tags: form.tags,
        description: form.description,
        readme_snippet: form.readme_snippet,
      };
      if (form.id) {
        await adminFetch(`/api/skills/${form.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        notify("Skill 已更新", "success");
      } else {
        const res = await adminFetch<{ autoFetched?: boolean }>("/api/skills", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        notify(
          res.autoFetched ? "Skill 已发布（已从 GitHub 自动填充信息）" : "Skill 已发布",
          "success"
        );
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
      await adminFetch(`/api/skills/${deleteTarget.id}`, { method: "DELETE" });
      notify(`已删除「${deleteTarget.name}」`, "success");
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "删除失败", "error");
    } finally {
      setDeleting(false);
    }
  }

  const pinnedCount = useMemo(() => items.filter((s) => s.pinned_at).length, [items]);

  async function togglePin(s: SkillRow) {
    try {
      await adminFetch(`/api/skills/${s.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !s.pinned_at }),
      });
      notify(s.pinned_at ? "已取消置顶" : "已置顶为推荐", "success");
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "操作失败", "error");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">自制 Skill 管理</h1>
          <p className="text-xs text-zinc-400">
            共 {items.length} 个 Skill · 已置顶 {pinnedCount} / 3
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400"
        >
          + 发布 Skill
        </button>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜索 Skill 名称、简介或标签…"
        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
      />

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">加载中…</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 py-12 text-center text-sm text-zinc-500">
          没有匹配的 Skill
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {s.pinned_at && (
                    <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                      推荐
                    </span>
                  )}
                  <span className="truncate font-medium text-zinc-100">{s.name}</span>
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[11px] text-emerald-400">
                    {s.version}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-zinc-400">{s.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePin(s)}
                  className={`rounded-md border px-2.5 py-1 text-xs hover:bg-zinc-900 ${
                    s.pinned_at
                      ? "border-amber-500/40 text-amber-400"
                      : "border-zinc-800 text-zinc-300"
                  }`}
                >
                  {s.pinned_at ? "取消置顶" : "置顶"}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  className="rounded-md border border-zinc-800 px-2.5 py-1 text-xs text-emerald-400 hover:bg-zinc-900"
                >
                  编辑
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(s)}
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
        title={form.id ? "编辑自制 Skill" : "发布自制 Skill"}
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-zinc-400">GitHub 仓库 / 子目录地址 *</label>
            <input
              required
              type="url"
              value={form.repo_url}
              onChange={(e) => setForm((p) => ({ ...p, repo_url: e.target.value }))}
              placeholder="https://github.com/你的用户名/仓库名"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
            {!form.id && (
              <p className="mt-1.5 text-xs text-zinc-500">
                只需填 GitHub 地址即可直接发布，系统会自动读取 SKILL.md / README、简介、标签并生成安装命令。
              </p>
            )}
          </div>

          <details open={Boolean(form.id)} className="rounded-lg border border-zinc-800/80 bg-zinc-950/40 p-3">
            <summary className="cursor-pointer select-none text-xs font-medium text-zinc-400 hover:text-zinc-200">
              {form.id ? "详细信息" : "可选：手动覆盖自动识别的字段"}
            </summary>

            <div className="mt-3 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">Skill 名称</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="留空自动读取"
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">版本号</label>
                  <input
                    value={form.version}
                    onChange={(e) => setForm((p) => ({ ...p, version: e.target.value }))}
                    placeholder="默认 v1.0.0"
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-400">安装命令</label>
                <input
                  value={form.install_cmd}
                  onChange={(e) => setForm((p) => ({ ...p, install_cmd: e.target.value }))}
                  placeholder="留空自动生成 npx skills add ..."
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 font-mono text-xs text-zinc-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-400">标签（逗号分隔）</label>
                <input
                  value={form.tags}
                  onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                  placeholder="留空自动读取仓库 Topics"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-400">功能简介</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="留空自动读取 SKILL.md / 仓库简介"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-400">使用说明 / 触发方式</label>
                <textarea
                  rows={5}
                  value={form.readme_snippet}
                  onChange={(e) => setForm((p) => ({ ...p, readme_snippet: e.target.value }))}
                  placeholder="留空自动截取 SKILL.md / README 正文"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                />
              </div>
            </div>
          </details>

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
              {saving ? "读取并发布中…" : form.id ? "保存修改" : "立即发布"}
            </button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="确认删除 Skill？"
        description={`将永久移除「${deleteTarget?.name ?? ""}」。`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
