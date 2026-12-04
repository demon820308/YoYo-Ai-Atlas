"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { adminFetch } from "@/lib/admin-client";
import { useToast } from "./AdminUI";

const ADMIN_NAV = [
  { href: "/admin", label: "概览看板", exact: true },
  { href: "/admin/workflows", label: "工作流管理" },
  { href: "/admin/nodes", label: "自制节点" },
  { href: "/admin/skills", label: "自制 Skill" },
  { href: "/admin/tutorials", label: "教程 / 分享" },
  { href: "/admin/news", label: "资讯同步" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { notify } = useToast();
  const [loggingOut, setLoggingOut] = useState(false);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await adminFetch("/api/admin/logout", { method: "POST" });
      notify("已退出管理后台", "info");
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "退出失败", "error");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <aside className="flex flex-col justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-3 lg:sticky lg:top-20 lg:h-[calc(100vh-8rem)]">
        <div className="space-y-1">
          <div className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
            内容运营后台
          </div>
          <nav className="flex flex-wrap gap-1 lg:flex-col">
            {ADMIN_NAV.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm transition ${
                    active
                      ? "bg-emerald-500/15 font-medium text-emerald-400"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-4 border-t border-zinc-800/80 pt-3">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full rounded-lg px-3 py-2 text-left text-xs text-zinc-400 hover:bg-zinc-900 hover:text-rose-400 disabled:opacity-50"
          >
            {loggingOut ? "正在退出…" : "退出登录"}
          </button>
        </div>
      </aside>

      <section className="min-w-0">{children}</section>
    </div>
  );
}
