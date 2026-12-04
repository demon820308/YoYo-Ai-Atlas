"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { TutorialItem } from "@/lib/tutorials";

export default function TutorialsPage() {
  const [items, setItems] = useState<TutorialItem[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());

    setLoading(true);
    fetch(`/api/tutorials?${params.toString()}`)
      .then((r) => r.json() as Promise<{ items?: TutorialItem[] }>)
      .then((data) => setItems(data.items || []))
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100">教程与其它分享</h1>
          <p className="mt-1 text-sm text-zinc-400">
            AI 创作提示词写作课与站内扩展教程，全部存储于本地数据库。
          </p>
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索教程名称、工具或要点…"
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none sm:w-72"
        />
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">加载中…</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 p-10 text-center text-sm text-zinc-500">
          没有匹配的教程或分享内容。
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col justify-between rounded-xl border p-5 transition hover:border-zinc-700 ${
                item.pinned_at
                  ? "border-amber-500/40 bg-zinc-900/50"
                  : "border-zinc-800/80 bg-zinc-900/30"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {item.pinned_at && (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/30">
                        推荐
                      </span>
                    )}
                    <span className="font-mono text-xs text-emerald-400">{item.tag}</span>
                  </div>
                  <span className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400">
                    {item.slug ? "站内课程" : "扩展分享"}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-medium text-zinc-100">{item.title}</h2>
                {item.slogan && (
                  <p className="mt-1 text-xs text-zinc-400">{item.slogan}</p>
                )}
                {item.highlights.length > 0 && (
                  <ul className="mt-3 space-y-1.5 border-t border-zinc-800/60 pt-3">
                    {item.highlights.map((h, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs leading-relaxed text-zinc-300"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-5 pt-2">
                {item.slug ? (
                  <Link
                    href={`/tutorials/${item.slug}`}
                    className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-500/15 px-4 py-2 text-sm font-medium text-emerald-400 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25"
                  >
                    进入站内阅读 →
                  </Link>
                ) : (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-500/15 px-4 py-2 text-sm font-medium text-emerald-400 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25"
                  >
                    查看详情 ↗
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
