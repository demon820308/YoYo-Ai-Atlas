import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "YoYo Ai Atlas — ComfyUI 工作流 · 自制节点 · 社区动态",
  description: "分享 ComfyUI 工作流 JSON、自制节点与自动收集的最新社区动态。",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
        <Suspense fallback={<div className="h-14 border-b border-zinc-800/80 bg-zinc-950/90" />}>
          <Navbar />
        </Suspense>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        <footer className="border-t border-zinc-900 py-6 text-center text-xs text-zinc-500">
          YoYo Ai Atlas · ComfyUI 工作流与自制节点图鉴
        </footer>
      </body>
    </html>
  );
}
