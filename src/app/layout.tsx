import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Serif_SC, Pacifico } from "next/font/google";
import { SiteShell } from "@/components/SiteShell";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const vintageScript = Pacifico({
  weight: "400",
  variable: "--font-vintage-script",
  subsets: ["latin"],
});

const vintageSerif = Noto_Serif_SC({
  weight: ["600", "700", "900"],
  variable: "--font-vintage-serif",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "YoYo Ai Atlas — ComfyUI 工作流 · 自制节点 · 社区动态",
  description: "分享 ComfyUI 工作流 JSON、自制节点与自动收集的最新社区动态。",
  icons: {
    icon: "/logo.png",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('yoyo_site_theme');var v=(t==='vintage')?'vintage':'dark';document.documentElement.dataset.theme=v;if(v==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      data-theme="dark"
      className={`${geistSans.variable} ${geistMono.variable} ${vintageScript.variable} ${vintageSerif.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <ThemeProvider>
          <SiteShell>{children}</SiteShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
