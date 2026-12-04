"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { NewsRow, NodeRow, SkillRow, WorkflowRow } from "@/lib/db";
import type { TutorialItem } from "@/lib/tutorials";

export default function HomePage() {
  const [workflows, setWorkflows] = useState<WorkflowRow[]>([]);
  const [nodes, setNodes] = useState<NodeRow[]>([]);
  const [skills, setSkills] = useState<SkillRow[]>([]);
  const [tutorials, setTutorials] = useState<TutorialItem[]>([]);
  const [news, setNews] = useState<NewsRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/workflows").then((r) => r.json() as Promise<{ items?: WorkflowRow[] }>),
      fetch("/api/nodes").then((r) => r.json() as Promise<{ items?: NodeRow[] }>),
      fetch("/api/skills").then((r) => r.json() as Promise<{ items?: SkillRow[] }>),
      fetch("/api/tutorials").then((r) => r.json() as Promise<{ items?: TutorialItem[] }>),
      fetch("/api/news").then((r) => r.json() as Promise<{ items?: NewsRow[] }>),
    ])
      .then(([wfData, nodeData, skillData, tutData, newsData]) => {
        setWorkflows((wfData.items || []).slice(0, 4));
        setNodes((nodeData.items || []).slice(0, 4));
        setSkills((skillData.items || []).slice(0, 4));
        setTutorials((tutData.items || []).slice(0, 4));
        setNews((newsData.items || []).slice(0, 6));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-12">
      <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6 sm:p-8">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-wider text-emerald-400">
            ComfyUI Hub
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">
            工作流、自制节点与社区最新动态
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            集中分享可直接导入的 ComfyUI 工作流 JSON、自制节点安装指南，以及自动收集的 Reddit (r/comfyui) 与 Civitai 最新动态。
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/workflows"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-emerald-400"
            >
              浏览工作流
            </Link>
            <Link
              href="/skills"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-zinc-500"
            >
              查看自制 Skill
            </Link>
            <Link
              href="/nodes"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-zinc-500"
            >
              查看自制节点
            </Link>
            <Link
              href="/tutorials"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-zinc-500"
            >
              教程与其它分享
            </Link>
            <Link
              href="/news"
              className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
            >
              最新动态
            </Link>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">正在加载内容…</div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-2">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-zinc-100">最新工作流</h2>
              <Link href="/workflows" className="text-xs text-emerald-400 hover:underline">
                全部 →
              </Link>
            </div>
            <div className="space-y-3">
              {workflows.map((wf) => (
                <Link
                  key={wf.id}
                  href={`/workflows/${wf.id}`}
                  className="block rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4 transition hover:border-zinc-700 hover:bg-zinc-900/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {wf.pinned_at && (
                        <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                          推荐
                        </span>
                      )}
                      <h3 className="truncate font-medium text-zinc-100">{wf.title}</h3>
                    </div>
                    <span className="shrink-0 rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                      {wf.category}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">{wf.description}</p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-zinc-500">
                    <span>{wf.node_count} 个节点</span>
                    <span>·</span>
                    <span>{wf.downloads} 次下载</span>
                  </div>
                </Link>
              ))}
              {workflows.length === 0 && (
                <p className="text-sm text-zinc-500">暂无工作流，前往管理后台上传。</p>
              )}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-zinc-100">自制 Skill</h2>
              <Link href="/skills" className="text-xs text-emerald-400 hover:underline">
                全部 →
              </Link>
            </div>
            <div className="space-y-3">
              {skills.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {s.pinned_at && (
                        <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                          推荐
                        </span>
                      )}
                      <h3 className="truncate font-medium text-zinc-100">{s.name}</h3>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-emerald-400">{s.version}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">{s.description}</p>
                  <div className="mt-3 flex items-center gap-3 text-xs">
                    <a
                      href={s.repo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-zinc-300 underline decoration-zinc-700 hover:text-emerald-400"
                    >
                      GitHub 仓库 ↗
                    </a>
                  </div>
                </div>
              ))}
              {skills.length === 0 && (
                <p className="text-sm text-zinc-500">暂无自制 Skill，前往管理后台发布。</p>
              )}
            </div>
          </section>
        </div>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-zinc-100">自制节点</h2>
          <Link href="/nodes" className="text-xs text-emerald-400 hover:underline">
            全部 →
          </Link>
        </div>
        {nodes.length === 0 ? (
          <p className="text-sm text-zinc-500">暂无自制节点，前往管理后台发布。</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {nodes.map((n) => (
              <div
                key={n.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      {n.pinned_at && (
                        <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                          推荐
                        </span>
                      )}
                      <h3 className="truncate text-sm font-medium text-zinc-100">{n.name}</h3>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-emerald-400">{n.version}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">{n.description}</p>
                </div>
                <div className="mt-3 text-xs">
                  <a
                    href={n.repo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-zinc-300 underline decoration-zinc-700 hover:text-emerald-400"
                  >
                    仓库地址 ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-zinc-100">教程与其它分享</h2>
          <Link href="/tutorials" className="text-xs text-emerald-400 hover:underline">
            全部 →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tutorials.map((tut) =>
            tut.slug ? (
              <Link
                key={tut.id}
                href={`/tutorials/${tut.slug}`}
                className="flex flex-col justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4 transition hover:border-zinc-700 hover:bg-zinc-900/60"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    {tut.pinned_at && (
                      <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                        推荐
                      </span>
                    )}
                    <span className="truncate font-mono text-[11px] text-emerald-400">{tut.tag}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-medium text-zinc-100">{tut.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{tut.slogan}</p>
                </div>
                <div className="mt-3 text-xs text-emerald-400">站内阅读 →</div>
              </Link>
            ) : (
              <a
                key={tut.id}
                href={tut.url}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4 transition hover:border-zinc-700 hover:bg-zinc-900/60"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    {tut.pinned_at && (
                      <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                        推荐
                      </span>
                    )}
                    <span className="truncate font-mono text-[11px] text-emerald-400">{tut.tag}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-medium text-zinc-100">{tut.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{tut.slogan}</p>
                </div>
                <div className="mt-3 text-xs text-zinc-500">查看详情 ↗</div>
              </a>
            )
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-zinc-100">社区最新动态 (Reddit / Civitai)</h2>
          <Link href="/news" className="text-xs text-emerald-400 hover:underline">
            查看更多 →
          </Link>
        </div>
        {news.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
            暂未同步动态。请前往{" "}
            <Link href="/admin" className="text-emerald-400 underline">
              管理后台
            </Link>{" "}
            点击「立即同步最新动态」。
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {news.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-4 transition hover:border-zinc-700"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono uppercase text-zinc-300">
                      {item.source}
                    </span>
                    <span className="text-zinc-500">▲ {item.score}</span>
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-sm font-medium text-zinc-100">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">{item.summary}</p>
                </div>
                <div className="mt-3 text-xs text-zinc-500">@{item.author}</div>
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
