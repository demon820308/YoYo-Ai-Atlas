"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "概览" },
  { href: "/workflows", label: "工作流" },
  { href: "/nodes", label: "自制节点" },
  { href: "/skills", label: "自制 Skill" },
  { href: "/tutorials", label: "教程分享" },
  { href: "/news", label: "最新动态" },
  { href: "/admin", label: "管理后台" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-100">
          <img
            src="/logo.png"
            alt="YoYo Ai Atlas"
            className="h-7 w-7 rounded-md object-contain"
          />
          <span>YoYo Ai Atlas</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-zinc-800 text-zinc-100 font-medium"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
