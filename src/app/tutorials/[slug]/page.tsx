"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import type { CourseDetail } from "@/lib/tutorials";

const COURSE_SWITCHER = [
  { slug: "minimax-h3", label: "MiniMax H3" },
  { slug: "higgsfield", label: "Higgsfield" },
  { slug: "midjourney", label: "Midjourney" },
  { slug: "cinedance-lira-acting", label: "CineDance × LIRA × 表演" },
];

function TutorialReaderContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [tocOpen, setTocOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`/api/tutorials/${slug}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ item?: CourseDetail }>) : null))
      .then((data) => setCourse(data?.item || null))
      .finally(() => setLoading(false));
  }, [slug]);

  // Wire up interactive copy buttons inside rendered course HTML
  useEffect(() => {
    const root = contentRef.current;
    if (!root || !course) return;

    const cleanups: Array<() => void> = [];
    root.querySelectorAll(".copybtn").forEach((btn) => {
      const box = btn.closest(".cb") || btn.parentElement;
      const pre = box?.querySelector("pre");
      if (!pre) return;

      const handler = async () => {
        try {
          await navigator.clipboard.writeText(pre.innerText);
          const orig = btn.textContent;
          btn.textContent = "已复制 ✓";
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = orig || "复制";
            btn.classList.remove("copied");
          }, 1500);
        } catch {
          // ignore clipboard error
        }
      };
      btn.addEventListener("click", handler);
      cleanups.push(() => btn.removeEventListener("click", handler));
    });

    return () => cleanups.forEach((fn) => fn());
  }, [course]);

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-zinc-500">
        正在加载课程内容…
      </div>
    );
  }

  if (!course) {
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-sm text-zinc-400">未找到该课程。</p>
        <Link href="/tutorials" className="text-sm text-emerald-400 underline">
          返回教程列表
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
        <Link href="/tutorials" className="text-xs text-zinc-400 hover:text-zinc-200">
          ← 返回教程列表
        </Link>
        <div className="flex flex-wrap gap-1.5">
          {COURSE_SWITCHER.map((c) => (
            <Link
              key={c.slug}
              href={`/tutorials/${c.slug}`}
              className={`rounded-md px-2.5 py-1 text-xs transition ${
                c.slug === slug
                  ? "bg-emerald-500 font-medium text-zinc-950"
                  : "border border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {c.label}
            </Link>
          ))}
        </div>
      </div>

      <header className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-emerald-400">
            站内沉浸阅读
          </span>
          {course.toc.length > 0 && (
            <button
              onClick={() => setTocOpen((v) => !v)}
              className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs text-zinc-200 lg:hidden"
            >
              {tocOpen ? "收起目录" : "打开目录"}
            </button>
          )}
        </div>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-100 sm:text-3xl">
          {course.title}
        </h1>
        {course.subtitle && (
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{course.subtitle}</p>
        )}
      </header>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {course.toc.length > 0 && (
          <aside
            className={`${
              tocOpen ? "block" : "hidden"
            } lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto`}
          >
            <nav className="space-y-1 rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-3 text-xs">
              <div className="px-2 pb-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                课程目录
              </div>
              {course.toc.map((item, idx) =>
                item.isGroup ? (
                  <div
                    key={idx}
                    className="px-2 pt-3 pb-1 text-[11px] font-semibold text-emerald-400"
                  >
                    {item.label}
                  </div>
                ) : (
                  <a
                    key={idx}
                    href={item.href}
                    onClick={() => setTocOpen(false)}
                    className="block rounded-md px-2 py-1.5 text-zinc-300 transition hover:bg-zinc-800 hover:text-zinc-100"
                  >
                    {item.label}
                  </a>
                )
              )}
            </nav>
          </aside>
        )}

        <article
          ref={contentRef}
          className="tutorial-prose min-w-0"
          dangerouslySetInnerHTML={{ __html: course.bodyHtml }}
        />
      </div>
    </div>
  );
}

export default function TutorialSlugPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-zinc-500">正在加载课程…</div>
      }
    >
      <TutorialReaderContent />
    </Suspense>
  );
}
