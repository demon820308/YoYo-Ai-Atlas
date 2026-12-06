"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { MatrixRain } from "./MatrixRain";
import { Navbar } from "./Navbar";
import { useSiteTheme } from "./ThemeProvider";
import { VintageSideMargins } from "./VintageSideMargins";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme } = useSiteTheme();
  const isAdmin = pathname.startsWith("/admin");
  const isVintage = !isAdmin && theme === "vintage";
  const isGeek = !isAdmin && theme === "dark";

  return (
    <div
      data-vintage-active={isVintage ? "true" : "false"}
      data-geek-active={isGeek ? "true" : "false"}
      className={`min-h-full flex flex-col ${
        isVintage
          ? "bg-[#F7F0DF] text-[#1E4239]"
          : isGeek
            ? "bg-[#030705] text-zinc-100"
            : "bg-zinc-950 text-zinc-100"
      }`}
    >
      {isVintage && (
        <>
          <div className="vintage-paper-overlay" aria-hidden="true" />
          <VintageSideMargins />
        </>
      )}
      {isGeek && (
        <>
          <MatrixRain />
          <div className="geek-scanlines" aria-hidden="true" />
        </>
      )}

      <Suspense
        fallback={
          <div
            className={
              isVintage
                ? "h-24 border-b border-[#1E4239]/30 bg-[#F7F0DF]"
                : "h-14 border-b border-zinc-800/80 bg-zinc-950/90"
            }
          />
        }
      >
        <Navbar />
      </Suspense>

      <main
        className={`relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 ${
          isVintage ? "vintage-scope" : isGeek ? "geek-scope" : ""
        }`}
      >
        {children}
      </main>

      {isVintage ? (
        <footer className="relative z-10 border-t border-[#1E4239] bg-[#1E4239] py-5 text-xs text-[#F6EBD4]/90">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
            <span>YoYo Ai Atlas · ComfyUI 工作流与自制节点图鉴</span>
            <div className="flex flex-wrap items-center gap-4 text-[#F6EBD4]/80">
              <Link href="/workflows" className="hover:text-white">
                工作流
              </Link>
              <Link href="/nodes" className="hover:text-white">
                自制节点
              </Link>
              <Link href="/skills" className="hover:text-white">
                自制 Skill
              </Link>
              <Link href="/tutorials" className="hover:text-white">
                教程分享
              </Link>
              <Link href="/news" className="hover:text-white">
                最新动态
              </Link>
              <span className="opacity-70">© 2026</span>
            </div>
          </div>
        </footer>
      ) : (
        <footer
          className={`relative z-10 border-t py-6 text-center text-xs ${
            isGeek
              ? "border-emerald-500/20 bg-[#030705]/90 font-mono text-emerald-500/70"
              : "border-zinc-900 text-zinc-500"
          }`}
        >
          {isGeek
            ? "SYS.ONLINE // YoYo Ai Atlas · ComfyUI 工作流与自制节点图鉴"
            : "YoYo Ai Atlas · ComfyUI 工作流与自制节点图鉴"}
        </footer>
      )}
    </div>
  );
}
