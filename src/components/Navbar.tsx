"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSiteTheme } from "./ThemeProvider";

const NAV_ITEMS = [
  { href: "/", label: "首页" },
  { href: "/workflows", label: "工作流" },
  { href: "/nodes", label: "自制节点" },
  { href: "/skills", label: "自制 Skill" },
  { href: "/tutorials", label: "教程分享" },
  { href: "/news", label: "最新动态" },
  { href: "/admin", label: "管理后台" },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useSiteTheme();
  const isAdmin = pathname.startsWith("/admin");
  const isVintage = !isAdmin && theme === "vintage";

  if (isVintage) {
    const leftItems = NAV_ITEMS.slice(0, 4);
    const rightItems = NAV_ITEMS.slice(4);

    return (
      <header className="relative z-30 border-b border-[#1E4239]/40 bg-[#F7F0DF]/95">
        {/* Top announcement strip */}
        <div className="bg-[#1E4239] px-4 py-1.5 text-[#F6EBD4]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 text-xs">
            <span className="hidden sm:inline opacity-80">VOL. 2026</span>
            <p className="mx-auto text-center font-medium tracking-wider">
              ★ ComfyUI 工作流 · 自制节点 · 每日社区同步 ★
            </p>
            <button
              type="button"
              onClick={toggleTheme}
              className="shrink-0 rounded border border-[#F6EBD4]/35 bg-[#F6EBD4]/10 px-2 py-0.5 text-[11px] text-[#F6EBD4] transition hover:bg-[#F6EBD4]/20"
              title="切换回原版暗黑极客风格"
            >
              🌙 暗黑极客
            </button>
          </div>
        </div>

        {/* Main centered emblem navbar */}
        <div className="mx-auto max-w-6xl px-4 py-3.5 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-3 md:flex-row">
            {/* Left nav */}
            <nav className="order-2 flex flex-wrap items-center justify-center gap-1 md:order-1 md:flex-1 md:justify-start">
              {leftItems.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded px-2.5 py-1 text-sm transition-colors ${
                      active
                        ? "border-b-2 border-[#D1574E] font-semibold text-[#1E4239]"
                        : "text-[#2E4F45] hover:bg-[#1E4239]/10 hover:text-[#1E4239]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Center vintage logo */}
            <Link
              href="/"
              className="order-1 flex flex-col items-center text-center md:order-2 md:px-4"
            >
              <span className="text-[10px] font-semibold tracking-[0.22em] text-[#1E4239]/80">
                EST. ★ 2026
              </span>
              <span className="font-vintage-script -my-0.5 text-2xl text-[#D1574E] drop-shadow-[1px_1px_0_rgba(246,235,212,0.9)] sm:text-3xl">
                YoYo Ai
              </span>
              <span className="font-vintage-serif text-lg font-extrabold tracking-widest text-[#1E4239]">
                Ai 图鉴
              </span>
              <span className="mt-0.5 text-[9px] tracking-[0.2em] text-[#395B51]">
                — COMFYUI ATLAS —
              </span>
            </Link>

            {/* Right nav */}
            <nav className="order-3 flex flex-wrap items-center justify-center gap-1 md:flex-1 md:justify-end">
              {rightItems.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded px-2.5 py-1 text-sm transition-colors ${
                      active
                        ? "border-b-2 border-[#D1574E] font-semibold text-[#1E4239]"
                        : "text-[#2E4F45] hover:bg-[#1E4239]/10 hover:text-[#1E4239]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>
    );
  }

  const isGeek = !isAdmin && theme === "dark";

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur ${
        isGeek
          ? "border-emerald-500/25 bg-[#030705]/90"
          : "border-zinc-800/80 bg-zinc-950/90"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-100">
          <img
            src="/logo.png"
            alt="YoYo Ai Atlas"
            className="h-7 w-7 rounded-md object-contain"
          />
          <span className={isGeek ? "font-mono text-emerald-300 geek-glow-text" : ""}>
            YoYo Ai Atlas
          </span>
          {isGeek && (
            <span className="hidden rounded border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400 sm:inline">
              MATRIX
            </span>
          )}
        </Link>

        <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? isGeek
                      ? "border border-emerald-500/35 bg-emerald-500/15 font-mono font-medium text-emerald-300"
                      : "bg-zinc-800 text-zinc-100 font-medium"
                    : isGeek
                      ? "font-mono text-zinc-400 hover:bg-emerald-500/10 hover:text-emerald-300"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {!isAdmin && (
            <button
              type="button"
              onClick={toggleTheme}
              className="ml-1 rounded-md border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1.5 text-xs text-emerald-300 transition hover:border-amber-500/50 hover:text-amber-200"
              title="切换为 1950s 复古图鉴风格"
            >
              📜 复古图鉴
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
