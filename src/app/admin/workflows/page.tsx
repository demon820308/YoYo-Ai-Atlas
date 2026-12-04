"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog, Drawer, useToast } from "@/components/admin/AdminUI";
import { adminFetch } from "@/lib/admin-client";
import type { WorkflowCategoryRow, WorkflowRow } from "@/lib/db";
import { parseComfyWorkflow } from "@/lib/workflow-parser";

const FALLBACK_CATEGORIES = ["文生图", "图生图", "视频生成", "其他"];

interface FormState {
  id?: string;
  title: string;
  category: string;
  tags: string;
  description: string;
  principle: string;
  images: string[];
  workflow_json: string;
}

const EMPTY_FORM: FormState = {
  title: "",
  category: "视频生成",
  tags: "",
  description: "",
  principle: "",
  images: [],
  workflow_json: "",
};

export default function AdminWorkflowsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<WorkflowRow[]>([]);
  const [categories, setCategories] = useState<WorkflowCategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("全部");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [catDrawerOpen, setCatDrawerOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState("");
  const [catSaving, setCatSaving] = useState(false);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: "workflow"; item: WorkflowRow }
    | { type: "category"; item: WorkflowCategoryRow }
    | { type: "image"; index: number }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const categoryNames = useMemo(
    () => (categories.length > 0 ? categories.map((c) => c.name) : FALLBACK_CATEGORIES),
    [categories]
  );

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const [wfData, catData] = await Promise.all([
        adminFetch<{ items: WorkflowRow[] }>("/api/workflows"),
        adminFetch<{ items: WorkflowCategoryRow[] }>("/api/categories"),
      ]);
      setItems(wfData.items || []);
      setCategories(catData.items || []);
    } catch (err) {
      notify(err instanceof Error ? err.message : "加载工作流失败", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((w) => {
      if (categoryFilter !== "全部" && w.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.tags.some((t) => t.toLowerCase().includes(q)) ||
        w.required_nodes.some((n) => n.toLowerCase().includes(q))
      );
    });
  }, [items, query, categoryFilter]);

  const jsonPreview = useMemo(() => {
    if (!form.workflow_json.trim()) return null;
    try {
      const parsed = parseComfyWorkflow(form.workflow_json);
      return { ok: true as const, nodeCount: parsed.nodeCount, nodes: parsed.requiredNodes };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : "JSON 格式无效",
      };
    }
  }, [form.workflow_json]);

  function openCreate() {
    setForm(EMPTY_FORM);
    setDrawerOpen(true);
  }

  function openEdit(w: WorkflowRow) {
    setForm({
      id: w.id,
      title: w.title,
      category: w.category,
      tags: w.tags.join(", "),
      description: w.description,
      principle: w.principle,
      images: w.images || [],
      workflow_json: w.workflow_json,
    });
    setDrawerOpen(true);
  }

  function handleJsonFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({
          ...prev,
          workflow_json: reader.result as string,
          title: prev.title || file.name.replace(/\.json$/i, ""),
        }));
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await adminFetch<{ url: string }>("/api/workflows/upload-image", {
          method: "POST",
          body: fd,
        });
        uploaded.push(res.url);
      }
      setForm((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }));
      notify(`已上传 ${uploaded.length} 张图片`, "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "图片上传失败", "error");
    } finally {
      setUploading(false);
    }
  }

  function moveImage(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= form.images.length) return;
    const next = [...form.images];
    [next[idx], next[target]] = [next[target], next[idx]];
    setForm((prev) => ({ ...prev, images: next }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (jsonPreview && !jsonPreview.ok) {
      notify(jsonPreview.error, "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        category: form.category,
        tags: form.tags,
        description: form.description,
        principle: form.principle,
        images: form.images,
        workflow_json: form.workflow_json,
      };
      if (form.id) {
        await adminFetch(`/api/workflows/${form.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        notify("工作流已更新", "success");
      } else {
        await adminFetch("/api/workflows", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        notify("工作流已发布", "success");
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
    if (deleteTarget.type === "image") {
      setForm((p) => ({
        ...p,
        images: p.images.filter((_, i) => i !== deleteTarget.index),
      }));
      setDeleteTarget(null);
      return;
    }
    setDeleting(true);
    try {
      if (deleteTarget.type === "workflow") {
        await adminFetch(`/api/workflows/${deleteTarget.item.id}`, { method: "DELETE" });
        notify(`已删除「${deleteTarget.item.title}」`, "success");
      } else {
        await adminFetch(`/api/categories/${deleteTarget.item.id}`, { method: "DELETE" });
        notify(`已删除分类「${deleteTarget.item.name}」，原工作流已归入「其他」`, "success");
      }
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "删除失败", "error");
    } finally {
      setDeleting(false);
    }
  }

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    const name = newCatName.trim();
    if (!name) return;
    setCatSaving(true);
    try {
      await adminFetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      setNewCatName("");
      notify(`已添加分类「${name}」`, "success");
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "添加分类失败", "error");
    } finally {
      setCatSaving(false);
    }
  }

  async function saveCategoryRename(id: string) {
    const name = editingCatName.trim();
    if (!name) return;
    setCatSaving(true);
    try {
      await adminFetch(`/api/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      setEditingCatId(null);
      notify("分类名称已更新", "success");
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "更新分类失败", "error");
    } finally {
      setCatSaving(false);
    }
  }

  const pinnedCount = useMemo(() => items.filter((w) => w.pinned_at).length, [items]);

  async function togglePin(w: WorkflowRow) {
    try {
      await adminFetch(`/api/workflows/${w.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !w.pinned_at }),
      });
      notify(w.pinned_at ? "已取消置顶" : "已置顶为推荐", "success");
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "操作失败", "error");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">工作流管理</h1>
          <p className="text-xs text-zinc-400">
            共 {items.length} 个工作流 · 已置顶 {pinnedCount} / 3
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCatDrawerOpen(true)}
            className="rounded-lg border border-zinc-800 px-3.5 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
          >
            分类管理
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400"
          >
            + 发布工作流
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索标题、标签或节点名…"
          className="min-w-[220px] flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
        >
          <option value="全部">全部分类</option>
          {categoryNames.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">加载中…</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 py-12 text-center text-sm text-zinc-500">
          没有匹配的工作流
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((w) => (
            <div
              key={w.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                {w.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={w.images[0]}
                    alt=""
                    className="h-14 w-20 shrink-0 rounded-lg border border-zinc-800 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-[11px] text-zinc-600">
                    无图
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {w.pinned_at && (
                      <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                        推荐
                      </span>
                    )}
                    <span className="truncate font-medium text-zinc-100">{w.title}</span>
                    <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-0.5 text-[11px] text-zinc-300">
                      {w.category}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-500">
                    <span>{w.node_count} 节点</span>
                    <span>{w.downloads} 次下载</span>
                    <span>{w.images.length} 张图</span>
                    {w.tags.length > 0 && <span>标签: {w.tags.join(" / ")}</span>}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePin(w)}
                  className={`rounded-md border px-2.5 py-1 text-xs hover:bg-zinc-900 ${
                    w.pinned_at
                      ? "border-amber-500/40 text-amber-400"
                      : "border-zinc-800 text-zinc-300"
                  }`}
                >
                  {w.pinned_at ? "取消置顶" : "置顶"}
                </button>
                <Link
                  href={`/workflows/${w.id}`}
                  target="_blank"
                  className="rounded-md border border-zinc-800 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-900"
                >
                  预览
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(w)}
                  className="rounded-md border border-zinc-800 px-2.5 py-1 text-xs text-emerald-400 hover:bg-zinc-900"
                >
                  编辑
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ type: "workflow", item: w })}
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
        title={form.id ? "编辑工作流" : "发布新工作流"}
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
              <label className="mb-1 block text-xs text-zinc-400">分类</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
              >
                {categoryNames.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-400">标签（逗号分隔）</label>
            <input
              value={form.tags}
              onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
              placeholder="Flux, 写实, 高清修复"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-400">1. 工作流说明</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-400">2. 原理剖析</label>
            <textarea
              rows={4}
              value={form.principle}
              onChange={(e) => setForm((p) => ({ ...p, principle: e.target.value }))}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>预览图片（第一张将作为封面）</span>
              <label className="cursor-pointer rounded bg-zinc-800 px-2.5 py-1 text-zinc-200 hover:bg-zinc-700">
                {uploading ? "上传中…" : "+ 上传图片"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            {form.images.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {form.images.map((img, idx) => (
                  <div
                    key={`${img}-${idx}`}
                    className="group relative rounded-lg border border-zinc-800 bg-zinc-900 p-1"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="h-16 w-24 rounded object-cover" />
                    <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        className="hover:text-zinc-100 disabled:opacity-30"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ type: "image", index: idx })}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        删除
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === form.images.length - 1}
                        className="hover:text-zinc-100 disabled:opacity-30"
                      >
                        →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>ComfyUI Workflow JSON *</span>
              <label className="cursor-pointer rounded bg-zinc-800 px-2.5 py-1 text-zinc-200 hover:bg-zinc-700">
                选择 .json 文件
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleJsonFile}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              required
              rows={8}
              value={form.workflow_json}
              onChange={(e) => setForm((p) => ({ ...p, workflow_json: e.target.value }))}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-200"
            />
            {jsonPreview && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs ${
                  jsonPreview.ok
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                }`}
              >
                {jsonPreview.ok
                  ? `解析成功：共 ${jsonPreview.nodeCount} 个节点（${jsonPreview.nodes.slice(0, 6).join(", ")}${jsonPreview.nodes.length > 6 ? "…" : ""}）`
                  : `JSON 解析错误：${jsonPreview.error}`}
              </div>
            )}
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

      <Drawer
        open={catDrawerOpen}
        title="工作流分类管理"
        onClose={() => {
          setCatDrawerOpen(false);
          setEditingCatId(null);
        }}
      >
        <div className="space-y-5">
          <form onSubmit={addCategory} className="flex gap-2">
            <input
              required
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="输入新分类名称…"
              className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={catSaving}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              添加
            </button>
          </form>

          <div className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900/40 px-3.5 py-2.5 text-sm"
              >
                {editingCatId === cat.id ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      value={editingCatName}
                      onChange={(e) => setEditingCatName(e.target.value)}
                      className="flex-1 rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-sm text-zinc-100"
                    />
                    <button
                      type="button"
                      disabled={catSaving}
                      onClick={() => saveCategoryRename(cat.id)}
                      className="text-xs text-emerald-400 hover:underline"
                    >
                      保存
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCatId(null)}
                      className="text-xs text-zinc-400 hover:underline"
                    >
                      取消
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-zinc-200">{cat.name}</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setEditingCatName(cat.name);
                        }}
                        className="text-xs text-emerald-400 hover:underline"
                      >
                        重命名
                      </button>
                      {cat.name !== "其他" && (
                        <button
                          type="button"
                          disabled={catSaving}
                          onClick={() => setDeleteTarget({ type: "category", item: cat })}
                          className="text-xs text-rose-400 hover:underline disabled:opacity-50"
                        >
                          删除
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
          <p className="text-xs text-zinc-500">
            提示：重命名分类会同步更新该分类下所有工作流；删除分类后，原属该分类的工作流将自动归入「其他」。
          </p>
        </div>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === "category"
            ? "确认删除分类？"
            : deleteTarget?.type === "image"
              ? "确认删除预览图？"
              : "确认删除工作流？"
        }
        description={
          deleteTarget?.type === "category"
            ? `将删除分类「${deleteTarget.item.name}」，原属该分类的工作流将自动归入「其他」。`
            : deleteTarget?.type === "image"
              ? "将从当前工作流表单中移除这张预览图（保存后生效）。"
              : `删除后无法恢复：将永久移除「${deleteTarget?.item.title ?? ""}」。`
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
