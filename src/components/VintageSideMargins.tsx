"use client";

import Link from "next/link";

const INDEX_TABS = [
  { href: "/workflows", num: "01", label: "工作流", accent: "border-[#D1574E] bg-[#F7E5DF]" },
  { href: "/nodes", num: "02", label: "节点", accent: "border-[#1E4239] bg-[#E3EDE7]" },
  { href: "/skills", num: "03", label: "Skill", accent: "border-[#8B5E2A] bg-[#F3E6CE]" },
  { href: "/tutorials", num: "04", label: "教程", accent: "border-[#284B41] bg-[#E8EFE9]" },
  { href: "/news", num: "05", label: "动态", accent: "border-[#D1574E] bg-[#F6EBD4]" },
];

export function VintageSideMargins() {
  return (
    <div className="pointer-events-none fixed inset-0 z-10 hidden xl:block">
      {/* Left: Stitched bookbinding spine + Ex-Libris stamp & corner flourishes */}
      <div
        className="fixed inset-y-0 left-0 flex w-16 flex-col items-center justify-between border-r-2 border-[#1E4239]/25 bg-[#EDE0C4]/60 py-20 shadow-[inset_-8px_0_14px_rgba(30,66,57,0.07)]"
        aria-hidden="true"
      >
        {/* Top corner flourish + mini Ex-Libris badge */}
        <div className="flex flex-col items-center gap-2 text-[#1E4239]/45">
          <svg viewBox="0 0 40 40" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M6 34V10a4 4 0 0 1 4-4h24" />
            <circle cx="14" cy="14" r="3" />
            <path d="M14 6v5M6 14h5" />
          </svg>
          <div className="flex flex-col items-center rounded border border-[#1E4239]/35 bg-[#F7F0DF]/80 px-1.5 py-2 shadow-sm">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#D1574E]" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="12" r="8" />
              <path d="M12 6l1.8 4.2L18 12l-4.2 1.8L12 18l-1.8-4.2L6 12l4.2-1.8z" />
            </svg>
            <span className="mt-1 font-vintage-serif text-[8px] tracking-[0.2em] [writing-mode:vertical-rl]">
              EX LIBRIS
            </span>
          </div>
        </div>

        {/* Criss-cross stitched binding eyelets */}
        <div className="flex flex-col items-center gap-5">
          {[0, 1, 2, 3].map((stitch) => (
            <svg key={stitch} viewBox="0 0 32 48" className="h-11 w-7" fill="none">
              <circle cx="16" cy="8" r="3.5" fill="#F7F0DF" stroke="#1E4239" strokeOpacity="0.45" strokeWidth="1.4" />
              <circle cx="16" cy="40" r="3.5" fill="#F7F0DF" stroke="#1E4239" strokeOpacity="0.45" strokeWidth="1.4" />
              <path
                d="M14 11L18 37M18 11L14 37"
                stroke="#D1574E"
                strokeOpacity="0.55"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          ))}
        </div>

        {/* Bottom vintage nib & corner ornament */}
        <div className="flex flex-col items-center gap-2 text-[#1E4239]/45">
          <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M16 4l6 10-3 10h-6L10 14l6-10z" />
            <circle cx="16" cy="14" r="1.5" fill="currentColor" />
            <path d="M16 4v8" />
          </svg>
          <svg viewBox="0 0 40 40" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M6 6v24a4 4 0 0 0 4 4h24" />
            <circle cx="14" cy="26" r="3" />
            <path d="M14 29v5M6 26h5" />
          </svg>
        </div>
      </div>

      {/* Right: Top compass ornament + Interactive Thumb Index Tabs + Bottom wax seal */}
      <div className="fixed inset-y-0 right-0 flex flex-col items-end justify-between py-24 pr-0">
        {/* Top right compass rose */}
        <div className="mr-3 flex flex-col items-center gap-1 text-[#1E4239]/30" aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.3">
            <circle cx="32" cy="32" r="24" strokeDasharray="3 3" />
            <circle cx="32" cy="32" r="16" />
            <path d="M32 4l4 24 24 4-24 4-4 24-4-24-24-4 24-4z" />
            <circle cx="32" cy="32" r="2.5" fill="currentColor" />
          </svg>
          <span className="font-mono text-[9px] tracking-[0.22em]">INDEX</span>
        </div>

        {/* Clickable Thumb Index Tabs */}
        <nav aria-label="图鉴书签目录" className="flex flex-col items-end gap-2.5">
          {INDEX_TABS.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`pointer-events-auto flex items-center gap-1.5 rounded-l-md border border-r-0 px-2.5 py-2 text-[11px] font-semibold text-[#1E4239] shadow-sm transition-transform hover:-translate-x-1 ${tab.accent}`}
            >
              <span className="text-[9px] text-[#D1574E]">✦</span>
              <span className="font-mono text-[10px] text-[#D1574E]">§{tab.num}</span>
              <span className="font-vintage-serif tracking-wider">{tab.label}</span>
            </Link>
          ))}
        </nav>

        {/* Bottom right vintage postmark seal */}
        <div className="mr-3 flex flex-col items-center gap-1 text-[#D1574E]/45" aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-12 w-12 -rotate-12" fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="32" cy="32" r="24" />
            <circle cx="32" cy="32" r="19" strokeDasharray="2 2" />
            <path d="M16 32h32" />
            <text
              x="32"
              y="26"
              textAnchor="middle"
              fontSize="7"
              fill="currentColor"
              stroke="none"
              fontFamily="monospace"
            >
              ATLAS
            </text>
            <text
              x="32"
              y="42"
              textAnchor="middle"
              fontSize="7"
              fill="currentColor"
              stroke="none"
              fontFamily="monospace"
            >
              2026
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
