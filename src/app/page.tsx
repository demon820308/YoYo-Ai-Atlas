"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSiteTheme } from "@/components/ThemeProvider";
import type { NewsRow, NodeRow, SkillRow, WorkflowRow } from "@/lib/db";
import type { TutorialItem } from "@/lib/tutorials";

function SectionBadgeIcon({
  kind,
  variant = "vintage",
}: {
  kind: "workflow" | "node" | "skill" | "tutorial" | "news";
  variant?: "vintage" | "geek";
}) {
  const isGeek = variant === "geek";
  const stroke = isGeek ? "#34D399" : "#1E4239";
  const fillPrimary = isGeek ? "rgba(16, 185, 129, 0.14)" : "#C3D7CA";
  const fillAccent = isGeek ? "#10B981" : "#D1574E";
  const fillSoft = isGeek ? "rgba(6, 78, 59, 0.55)" : "#E3D3B1";
  const fillPaper = isGeek ? "#04120C" : "#FBF6EA";
  const lineMuted = isGeek ? "#6EE7B7" : "#395B51";

  switch (kind) {
    case "workflow":
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none">
          <rect x="12" y="18" width="28" height="28" rx="3" fill={fillPrimary} stroke={stroke} strokeWidth="2.2" />
          <path d="M18 26h16M18 33h10M18 40h14" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <circle cx="44" cy="24" r="9" fill={fillAccent} stroke={stroke} strokeWidth="2" />
          <circle cx="44" cy="24" r="3" fill={fillPaper} stroke={stroke} strokeWidth="1.5" />
          <circle cx="45" cy="43" r="6" fill={fillSoft} stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case "node":
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none">
          <rect x="16" y="14" width="16" height="28" rx="8" fill={fillSoft} stroke={stroke} strokeWidth="2.2" />
          <path d="M24 22v12M20 26h8" stroke={fillAccent} strokeWidth="2" strokeLinecap="round" />
          <rect x="18" y="42" width="12" height="6" rx="1.5" fill={stroke} />
          <circle cx="45" cy="22" r="5" fill={fillAccent} stroke={stroke} strokeWidth="1.8" />
          <circle cx="48" cy="40" r="5" fill={fillPrimary} stroke={stroke} strokeWidth="1.8" />
          <path d="M32 28l9-5M32 32l12 7" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case "skill":
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none">
          <rect x="13" y="17" width="38" height="30" rx="3" fill={fillPrimary} stroke={stroke} strokeWidth="2.2" />
          <path d="M17 42L42 17l5 5-25 25-6 1 1-6z" fill={fillSoft} stroke={stroke} strokeWidth="2" />
          <path d="M22 21l4 4M28 21l4 4" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M44 13l1.5 3.5L49 18l-3.5 1.5L44 23l-1.5-3.5L39 18l3.5-1.5L44 13z" fill={fillAccent} />
        </svg>
      );
    case "tutorial":
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none">
          <path d="M12 20c8-3 15-1 20 3 5-4 12-6 20-3v26c-8-3-15-1-20 3-5-4-12-6-20-3V20z" fill={fillPaper} stroke={stroke} strokeWidth="2.2" />
          <path d="M32 23v26" stroke={stroke} strokeWidth="2" />
          <path d="M17 26h10M17 32h10M37 26h10M37 32h10" stroke={lineMuted} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M43 16l5 5-12 12-4-1 1-4 10-12z" fill={fillAccent} stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case "news":
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none">
          <rect x="13" y="22" width="30" height="22" rx="3" fill={fillAccent} stroke={stroke} strokeWidth="2.2" />
          <rect x="17" y="27" width="13" height="12" rx="1.5" fill={fillPaper} stroke={stroke} strokeWidth="1.5" />
          <circle cx="36" cy="30" r="2.5" fill={fillPaper} />
          <circle cx="36" cy="37" r="2.5" fill={fillPaper} />
          <path d="M22 22l12-9" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M34 40h18l-3 9H31l3-9z" fill={fillSoft} stroke={stroke} strokeWidth="2" />
        </svg>
      );
  }
}

const CORE_SECTIONS: Array<{
  href: string;
  label: string;
  cmd: string;
  kind: "workflow" | "node" | "skill" | "tutorial" | "news";
}> = [
  { href: "/workflows", label: "工作流", cmd: "./workflows", kind: "workflow" },
  { href: "/nodes", label: "自制节点", cmd: "./nodes", kind: "node" },
  { href: "/skills", label: "自制 Skill", cmd: "./skills", kind: "skill" },
  { href: "/tutorials", label: "教程分享", cmd: "./tutorials", kind: "tutorial" },
  { href: "/news", label: "最新动态", cmd: "./news", kind: "news" },
];

function SectionHeading({
  num,
  title,
  href,
  linkText,
  isVintage,
}: {
  num: string;
  title: string;
  href: string;
  linkText: string;
  isVintage: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between ${
        isVintage ? "vintage-section-header" : ""
      }`}
    >
      <h2 className="flex items-center gap-2 text-lg font-medium text-zinc-100">
        {isVintage && (
          <span className="font-mono text-xs font-semibold text-[#D1574E]">§ {num}</span>
        )}
        <span>{title}</span>
      </h2>
      <Link href={href} className="text-xs text-emerald-400 hover:underline">
        {linkText}
      </Link>
    </div>
  );
}

export default function HomePage() {
  const { theme } = useSiteTheme();
  const isVintage = theme === "vintage";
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
      {isVintage ? (
        <>
          {/* Vintage Hero Sage Card */}
          <section className="vintage-sage-surface relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:px-10 lg:py-9">
            <div className="grid items-center gap-6 lg:grid-cols-[1.05fr_1fr]">
              <div className="relative z-10 space-y-3 text-center lg:text-left">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#1E4239]">
                  ★ 真实创作 · 永不过时 ★
                </p>
                <div className="font-vintage-script text-5xl leading-none text-[#D1574E] drop-shadow-[2px_2px_0_#FBF6EA] sm:text-6xl">
                  Workflow
                </div>
                <h1 className="font-vintage-serif text-3xl font-black tracking-wide text-[#1E4239] sm:text-4xl">
                  创意永不止步
                </h1>
                <p className="mx-auto max-w-md text-sm leading-relaxed text-[#284B41] lg:mx-0">
                  集中分享可直接导入的 ComfyUI 工作流 JSON、自制节点安装指南，以及自动收集的 Reddit (r/comfyui) 与 Civitai 最新动态。
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2 lg:justify-start">
                  <Link
                    href="/workflows"
                    className="vintage-ribbon px-7 py-2.5 text-sm font-semibold tracking-wider shadow-sm"
                  >
                    ★ 浏览工作流 → ★
                  </Link>
                  <Link
                    href="/tutorials"
                    className="rounded-md border border-[#1E4239]/50 bg-[#FBF6EA]/90 px-4 py-2 text-xs font-semibold text-[#1E4239] transition hover:bg-[#FBF6EA]"
                  >
                    教程与其它分享
                  </Link>
                </div>
              </div>

              <div className="relative flex items-center justify-center">
                <img
                  src="/vintage/hero-studio.jpg"
                  alt="YoYo Ai 图鉴复古工作台"
                  className="w-full max-w-md rounded-xl object-contain mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_62%,transparent_98%)]"
                />
                <div className="vintage-starburst absolute bottom-2 right-2 flex h-16 w-16 rotate-6 flex-col items-center justify-center rounded-full text-center text-[10px] font-bold leading-tight shadow-md sm:h-20 sm:w-20 sm:text-xs">
                  <span>即下即用</span>
                  <span className="font-mono text-[9px] text-[#E3D3B1]">· JSON ·</span>
                </div>
              </div>
            </div>
          </section>

          {/* 5 Circular Category Badges */}
          <section className="space-y-6">
            <div className="flex items-center justify-center gap-4">
              <span className="h-[1.5px] flex-1 bg-[#1E4239]/35" />
              <h2 className="font-vintage-serif flex items-center gap-2 text-lg font-bold tracking-widest text-[#1E4239] sm:text-xl">
                <span className="text-[#D1574E]">★</span>
                <span>核心板块</span>
                <span className="text-[#D1574E]">★</span>
              </h2>
              <span className="h-[1.5px] flex-1 bg-[#1E4239]/35" />
            </div>

            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
              {CORE_SECTIONS.map((sec) => (
                <Link
                  key={sec.href}
                  href={sec.href}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#1E4239] bg-[#FBF6EA] p-1.5 shadow-sm transition-transform group-hover:-translate-y-1">
                    <div className="flex h-full w-full items-center justify-center rounded-full border border-[#1E4239]/40 bg-[#F4EAD2]">
                      <SectionBadgeIcon kind={sec.kind} />
                    </div>
                  </div>
                  <span className="vintage-ribbon -mt-3 px-4 py-1 text-xs font-bold tracking-wider shadow-sm">
                    ★ {sec.label} ★
                  </span>
                  <span className="mt-1 text-[10px] text-[#1E4239]">★</span>
                </Link>
              ))}
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="geek-terminal-card relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:px-10 lg:py-9">
            <div className="mb-5 flex items-center justify-between border-b border-emerald-500/20 pb-3 font-mono text-[11px] text-emerald-400/80">
              <span>[ ROOT@YOYO-ATLAS:~ ]</span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                MATRIX_NODE_ACTIVE
              </span>
            </div>

            <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr]">
              <div className="relative z-10 space-y-3.5">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-emerald-400">
                  &gt; COMFYUI // NEURAL WORKFLOW MATRIX
                </p>
                <h1 className="font-mono text-2xl font-semibold tracking-tight text-zinc-100 sm:text-4xl">
                  <span className="text-emerald-300 geek-glow-text">工作流、自制节点</span>
                  与社区实时矩阵
                  <span className="geek-cursor" aria-hidden="true" />
                </h1>
                <p className="max-w-xl text-sm leading-relaxed text-zinc-400">
                  集中分享可直接导入的 ComfyUI 工作流 JSON、自制节点安装指南，以及自动收集的 Reddit (r/comfyui) 与 Civitai 最新动态。
                </p>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <Link
                    href="/workflows"
                    className="rounded-lg bg-emerald-500 px-4 py-2 font-mono text-sm font-semibold text-zinc-950 shadow-[0_0_18px_rgba(16,185,129,0.35)] transition hover:bg-emerald-400"
                  >
                    &gt; ./browse_workflows
                  </Link>
                  <Link
                    href="/skills"
                    className="rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-3.5 py-2 font-mono text-xs font-medium text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-900/40"
                  >
                    ./skills
                  </Link>
                  <Link
                    href="/nodes"
                    className="rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-3.5 py-2 font-mono text-xs font-medium text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-900/40"
                  >
                    ./nodes
                  </Link>
                  <Link
                    href="/tutorials"
                    className="rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-3.5 py-2 font-mono text-xs font-medium text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-900/40"
                  >
                    ./tutorials
                  </Link>
                  <Link
                    href="/news"
                    className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-3.5 py-2 font-mono text-xs text-zinc-400 transition hover:border-emerald-500/40 hover:text-emerald-300"
                  >
                    ./news
                  </Link>
                </div>
              </div>

              <div className="relative flex items-center justify-center">
                <img
                  src="/geek/hero-matrix.jpg"
                  alt="YoYo Ai 骇客帝国终端工作台"
                  className="w-full max-w-md rounded-xl object-contain [mask-image:radial-gradient(ellipse_at_center,black_62%,transparent_98%)]"
                />
                <div className="absolute bottom-2 right-2 flex flex-col items-center justify-center rounded-lg border border-emerald-400/50 bg-[#030a07]/90 px-3 py-1.5 text-center font-mono shadow-[0_0_16px_rgba(16,185,129,0.28)]">
                  <span className="text-[11px] font-bold text-emerald-300">即下即用</span>
                  <span className="text-[9px] tracking-widest text-emerald-500">· JSON ·</span>
                </div>
              </div>
            </div>
          </section>

          {/* 5 Matrix Core Section Badges */}
          <section className="space-y-6">
            <div className="flex items-center justify-center gap-4">
              <span className="h-px flex-1 bg-emerald-500/25" />
              <h2 className="font-mono flex items-center gap-2 text-sm font-semibold tracking-[0.2em] text-emerald-300 sm:text-base">
                <span className="text-emerald-500">[</span>
                <span>CORE_MODULES</span>
                <span className="text-emerald-500">]</span>
              </h2>
              <span className="h-px flex-1 bg-emerald-500/25" />
            </div>

            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
              {CORE_SECTIONS.map((sec) => (
                <Link
                  key={sec.href}
                  href={sec.href}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="flex h-28 w-28 items-center justify-center rounded-full border border-emerald-500/45 bg-[#04100a] p-1.5 shadow-[0_0_20px_rgba(16,185,129,0.12)] transition-transform group-hover:-translate-y-1 group-hover:border-emerald-400 group-hover:shadow-[0_0_24px_rgba(52,211,153,0.25)]">
                    <div className="flex h-full w-full items-center justify-center rounded-full border border-emerald-500/25 bg-[#061810]">
                      <SectionBadgeIcon kind={sec.kind} variant="geek" />
                    </div>
                  </div>
                  <span className="-mt-3 rounded border border-emerald-500/45 bg-[#04140d] px-3.5 py-1 font-mono text-xs font-semibold tracking-wider text-emerald-300 shadow-sm">
                    {sec.label}
                  </span>
                  <span className="mt-1 font-mono text-[10px] text-emerald-500/70">
                    {sec.cmd}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">正在加载内容…</div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-2">
          <section className="space-y-4">
            <SectionHeading num="01" title="最新工作流" href="/workflows" linkText="全部 →" isVintage={isVintage} />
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
            <SectionHeading num="02" title="自制 Skill" href="/skills" linkText="全部 →" isVintage={isVintage} />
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
        <SectionHeading num="03" title="自制节点" href="/nodes" linkText="全部 →" isVintage={isVintage} />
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
        <SectionHeading num="04" title="教程与其它分享" href="/tutorials" linkText="全部 →" isVintage={isVintage} />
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

      {isVintage ? (
        <section className="vintage-sage-surface overflow-hidden rounded-2xl p-6 sm:p-8">
          <div className="grid items-center gap-6 md:grid-cols-[0.85fr_1.15fr]">
            <div className="flex justify-center">
              <img
                src="/vintage/tutorial-reader.jpg"
                alt="阅读创作教程手册"
                className="w-full max-w-xs rounded-xl object-contain mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_60%,transparent_96%)]"
              />
            </div>
            <div className="space-y-3 text-center md:text-left">
              <h2 className="font-vintage-serif text-2xl font-black text-[#1E4239] sm:text-3xl">
                不仅是工具，更是一种创作方式
              </h2>
              <p className="text-sm leading-relaxed text-[#284B41]">
                从基础节点连线到高阶工作流调优，我们在教程与分享专栏整理了可直接查阅的实战手册，助你系统掌握创作全流程。
              </p>
              <div className="pt-1">
                <Link
                  href="/tutorials"
                  className="vintage-ribbon px-6 py-2 text-sm font-semibold tracking-wider"
                >
                  阅读教程指南 →
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="geek-terminal-card overflow-hidden rounded-2xl p-6 sm:p-8">
          <div className="grid items-center gap-6 md:grid-cols-[0.85fr_1.15fr]">
            <div className="flex justify-center">
              <img
                src="/geek/tutorial-matrix.jpg"
                alt="矩阵终端教程手册"
                className="w-full max-w-xs rounded-xl object-contain [mask-image:radial-gradient(ellipse_at_center,black_60%,transparent_96%)]"
              />
            </div>
            <div className="space-y-3 text-center md:text-left">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
                {"// SYSTEM_MANUAL.MD"}
              </p>
              <h2 className="font-mono text-2xl font-bold text-emerald-200 geek-glow-text sm:text-3xl">
                不仅是工具，更是一套可编排的视觉系统
              </h2>
              <p className="text-sm leading-relaxed text-zinc-400">
                从基础节点连线到高阶工作流调优，我们在教程与分享专栏整理了可直接查阅的实战手册，助你系统掌握创作全流程。
              </p>
              <div className="pt-1">
                <Link
                  href="/tutorials"
                  className="inline-block rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-5 py-2 font-mono text-sm font-semibold text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.2)] transition hover:bg-emerald-500/25"
                >
                  &gt; cat ./tutorials/guide.md
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <SectionHeading
          num="05"
          title="社区最新动态 (Reddit / Civitai)"
          href="/news"
          linkText="查看更多 →"
          isVintage={isVintage}
        />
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
