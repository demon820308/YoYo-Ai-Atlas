"use client";

import { useEffect, useRef } from "react";

// Authentic Oracle Bone Script (甲骨文) pictograph strokes normalized to a 0..20 viewBox.
// Pre-rendered to offscreen sprites so every browser renders them without needing an external font.
type GlyphDrawer = (ctx: CanvasRenderingContext2D) => void;

const ORACLE_GLYPHS: GlyphDrawer[] = [
  // 日 (Sun)
  (c) => {
    c.beginPath();
    c.arc(10, 10, 6.2, 0, Math.PI * 2);
    c.moveTo(8.5, 10);
    c.lineTo(11.5, 10);
    c.stroke();
  },
  // 月 (Moon)
  (c) => {
    c.beginPath();
    c.moveTo(12, 3);
    c.quadraticCurveTo(5, 10, 12, 17);
    c.quadraticCurveTo(15, 10, 12, 3);
    c.moveTo(9, 10);
    c.lineTo(12.5, 10);
    c.stroke();
  },
  // 山 (Mountain)
  (c) => {
    c.beginPath();
    c.moveTo(3, 16);
    c.lineTo(17, 16);
    c.moveTo(5, 16);
    c.lineTo(5, 9);
    c.lineTo(7, 13);
    c.lineTo(10, 4);
    c.lineTo(13, 13);
    c.lineTo(15, 9);
    c.lineTo(15, 16);
    c.stroke();
  },
  // 水 (Water)
  (c) => {
    c.beginPath();
    c.moveTo(10, 3);
    c.quadraticCurveTo(7, 7, 11, 10);
    c.quadraticCurveTo(13, 13, 10, 17);
    c.moveTo(5, 5);
    c.lineTo(5, 8);
    c.moveTo(5, 12);
    c.lineTo(5, 15);
    c.moveTo(15, 5);
    c.lineTo(15, 8);
    c.moveTo(15, 12);
    c.lineTo(15, 15);
    c.stroke();
  },
  // 火 (Fire)
  (c) => {
    c.beginPath();
    c.moveTo(10, 3);
    c.quadraticCurveTo(6, 10, 4, 16);
    c.moveTo(10, 3);
    c.quadraticCurveTo(14, 10, 16, 16);
    c.moveTo(10, 9);
    c.lineTo(10, 17);
    c.moveTo(6, 11);
    c.lineTo(8, 13);
    c.moveTo(14, 11);
    c.lineTo(12, 13);
    c.stroke();
  },
  // 木 (Tree)
  (c) => {
    c.beginPath();
    c.moveTo(10, 3);
    c.lineTo(10, 17);
    c.moveTo(4, 6);
    c.quadraticCurveTo(10, 10, 16, 6);
    c.moveTo(4, 16);
    c.quadraticCurveTo(10, 12, 16, 16);
    c.stroke();
  },
  // 人 (Person)
  (c) => {
    c.beginPath();
    c.moveTo(11, 4);
    c.quadraticCurveTo(9, 10, 6, 17);
    c.moveTo(9, 9);
    c.lineTo(14, 13);
    c.stroke();
  },
  // 天 (Sky / Great)
  (c) => {
    c.beginPath();
    c.arc(10, 5, 2.2, 0, Math.PI * 2);
    c.moveTo(10, 7.2);
    c.lineTo(10, 13);
    c.moveTo(4, 10);
    c.lineTo(16, 10);
    c.moveTo(10, 13);
    c.lineTo(5, 17);
    c.moveTo(10, 13);
    c.lineTo(15, 17);
    c.stroke();
  },
  // 王 (King / Axe)
  (c) => {
    c.beginPath();
    c.moveTo(10, 4);
    c.lineTo(10, 16);
    c.moveTo(5, 5);
    c.lineTo(15, 5);
    c.moveTo(6, 10);
    c.lineTo(14, 10);
    c.moveTo(4, 16);
    c.lineTo(16, 16);
    c.stroke();
  },
  // 卜 (Divination crack)
  (c) => {
    c.beginPath();
    c.moveTo(8, 3);
    c.lineTo(8, 17);
    c.moveTo(8, 9);
    c.lineTo(15, 6);
    c.stroke();
  },
  // 目 (Eye)
  (c) => {
    c.beginPath();
    c.moveTo(3, 10);
    c.quadraticCurveTo(10, 4, 17, 10);
    c.quadraticCurveTo(10, 16, 3, 10);
    c.moveTo(10, 10);
    c.arc(10, 10, 1.8, 0, Math.PI * 2);
    c.stroke();
  },
  // 口 (Mouth)
  (c) => {
    c.beginPath();
    c.moveTo(4, 7);
    c.lineTo(16, 7);
    c.lineTo(14, 15);
    c.lineTo(6, 15);
    c.closePath();
    c.stroke();
  },
  // 雨 (Rain)
  (c) => {
    c.beginPath();
    c.moveTo(3, 4);
    c.lineTo(17, 4);
    c.moveTo(6, 7);
    c.lineTo(6, 10);
    c.moveTo(10, 7);
    c.lineTo(10, 10);
    c.moveTo(14, 7);
    c.lineTo(14, 10);
    c.moveTo(6, 13);
    c.lineTo(6, 16);
    c.moveTo(10, 13);
    c.lineTo(10, 16);
    c.moveTo(14, 13);
    c.lineTo(14, 16);
    c.stroke();
  },
  // 舟 (Boat)
  (c) => {
    c.beginPath();
    c.moveTo(5, 4);
    c.quadraticCurveTo(4, 10, 5, 16);
    c.moveTo(15, 4);
    c.quadraticCurveTo(16, 10, 15, 16);
    c.moveTo(5, 4);
    c.lineTo(15, 4);
    c.moveTo(5, 10);
    c.lineTo(15, 10);
    c.moveTo(5, 16);
    c.lineTo(15, 16);
    c.stroke();
  },
  // 戈 (Halberd)
  (c) => {
    c.beginPath();
    c.moveTo(10, 3);
    c.lineTo(10, 17);
    c.moveTo(5, 6);
    c.lineTo(16, 6);
    c.lineTo(13, 9);
    c.moveTo(8, 15);
    c.lineTo(12, 15);
    c.stroke();
  },
  // 鼎 (Tripod cauldron)
  (c) => {
    c.beginPath();
    c.moveTo(5, 4);
    c.lineTo(5, 7);
    c.moveTo(15, 4);
    c.lineTo(15, 7);
    c.rect(5, 7, 10, 5);
    c.moveTo(6, 12);
    c.lineTo(4, 17);
    c.moveTo(10, 12);
    c.lineTo(10, 17);
    c.moveTo(14, 12);
    c.lineTo(16, 17);
    c.stroke();
  },
  // 魚 (Fish)
  (c) => {
    c.beginPath();
    c.moveTo(10, 3);
    c.quadraticCurveTo(5, 7, 10, 13);
    c.quadraticCurveTo(15, 7, 10, 3);
    c.moveTo(10, 13);
    c.lineTo(6, 17);
    c.moveTo(10, 13);
    c.lineTo(14, 17);
    c.moveTo(7, 8);
    c.lineTo(13, 8);
    c.stroke();
  },
  // 門 (Gate)
  (c) => {
    c.beginPath();
    c.moveTo(5, 4);
    c.lineTo(5, 17);
    c.moveTo(5, 5);
    c.lineTo(9, 5);
    c.lineTo(9, 12);
    c.lineTo(5, 12);
    c.moveTo(15, 4);
    c.lineTo(15, 17);
    c.moveTo(15, 5);
    c.lineTo(11, 5);
    c.lineTo(11, 12);
    c.lineTo(15, 12);
    c.stroke();
  },
];

function createGlyphSprites(color: string, size: number): HTMLCanvasElement[] {
  const scale = size / 20;
  return ORACLE_GLYPHS.map((drawGlyph) => {
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const octx = off.getContext("2d");
    if (octx) {
      octx.scale(scale, scale);
      octx.strokeStyle = color;
      octx.lineWidth = 1.5;
      octx.lineCap = "round";
      octx.lineJoin = "round";
      drawGlyph(octx);
    }
    return off;
  });
}

export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cellSize = 20;
    const normalSprites = createGlyphSprites("#10b981", cellSize);
    const brightSprites = createGlyphSprites("#6ee7b7", cellSize);

    let columns = 0;
    let drops: number[] = [];
    let rafId = 0;
    let lastTime = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.max(1, Math.floor(canvas.width / cellSize));
      drops = Array.from({ length: columns }, () =>
        Math.floor(Math.random() * Math.max(1, canvas.height / cellSize))
      );
    };

    const draw = (now: number) => {
      if (now - lastTime >= 60) {
        lastTime = now;
        ctx.fillStyle = "rgba(3, 7, 5, 0.10)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Keep center content clean; always leave visible left/right gutters even on 1280px/scaled screens
        const sideMargin = Math.max(
          (canvas.width - 1152) / 2,
          Math.min(80, canvas.width * 0.15)
        );

        for (let i = 0; i < drops.length; i++) {
          const x = i * cellSize;
          if (x + cellSize > sideMargin && x < canvas.width - sideMargin) {
            continue;
          }

          const idx = Math.floor(Math.random() * ORACLE_GLYPHS.length);
          const y = drops[i] * cellSize;
          const sprite = Math.random() > 0.85 ? brightSprites[idx] : normalSprites[idx];

          ctx.drawImage(sprite, x, y);

          if (y > canvas.height && Math.random() > 0.96) {
            drops[i] = 0;
          }
          drops[i]++;
        }
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    if (reducedMotion) {
      for (let step = 0; step < 18; step++) draw(step * 70);
    } else {
      rafId = requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-35"
    />
  );
}
