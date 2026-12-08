"use client";

import { useEffect, useRef, useState } from "react";
import type { InvitationTemplate } from "@/lib/templates";
import { renderTemplate, type RenderRatio } from "@/lib/templateRender";

interface TemplateCanvasProps {
  template: InvitationTemplate;
  values: Record<string, string>;
  ratio: RenderRatio;
  guestName?: string;
  className?: string;
  label?: string;
}

/**
 * Menggambar kartu template + teks pengguna. Gambar kartu tidak bisa diubah pengguna.
 */
export default function TemplateCanvas({
  template,
  values,
  ratio,
  guestName,
  className = "",
  label,
}: TemplateCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const draw = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const cssW = canvas.clientWidth || 600;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.min(1600, Math.max(360, Math.round(cssW * dpr)));
        renderTemplate(canvas, { template, values, ratio, width, guestName })
          .then(() => setReady(true))
          .catch(() => undefined);
      });
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [template, values, ratio, guestName]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label || `Pratinjau ${template.title}`}
      className={`block w-full h-full transition-opacity duration-500 ease-out ${ready ? "opacity-100" : "opacity-0"} ${className}`}
    />
  );
}
