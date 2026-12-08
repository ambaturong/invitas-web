"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import type { EventDetails } from "@/lib/types";
import { TEMPLATES, sanitizeValues } from "@/lib/templates";
import { exportTemplatePng } from "@/lib/templateRender";

type Ratio = "1:1" | "9:16";
const RATIOS: Ratio[] = ["9:16", "1:1"];

function slug(text: string) {
  return text.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40) || "tamu";
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Untuk admin: unduh hasil HD dari data pesanan (hanya muncul untuk produk berbasis template). */
export default function TemplateDownloads({
  details,
  guests,
}: {
  details?: EventDetails | null;
  guests: string[];
}) {
  const [busy, setBusy] = useState("");
  const [guestRatio, setGuestRatio] = useState<Ratio>("9:16");
  const template = details?.templateKey ? TEMPLATES[details.templateKey] : null;
  if (!template || !details) return null;
  const values = sanitizeValues(template, details.fields);

  const one = async (ratio: Ratio, guestName?: string) => {
    const blob = await exportTemplatePng({ template, values, ratio, guestName });
    const tail = guestName ? `-${slug(guestName)}` : "";
    save(blob, `invitas-${template.key}-${ratio.replace(":", "x")}${tail}.png`);
  };

  const run = async (label: string, job: () => Promise<void>) => {
    setBusy(label);
    try {
      await job();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal membuat file");
    }
    setBusy("");
  };

  return (
    <div className="pl-3 pt-1 flex flex-wrap items-center gap-1.5">
      <Download className="w-3.5 h-3.5 opacity-70" />
      {RATIOS.map((r) => (
        <button
          key={r}
          type="button"
          disabled={!!busy}
          onClick={() => run(r, () => one(r))}
          className="px-2.5 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-bold cursor-pointer disabled:opacity-50"
        >
          {busy === r ? "Membuat..." : `HD ${r}`}
        </button>
      ))}
      {guests.length > 0 && (
        <>
          <select
            value={guestRatio}
            onChange={(e) => setGuestRatio(e.target.value as Ratio)}
            className="px-2 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-bold"
          >
            {RATIOS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!!busy}
            onClick={() =>
              run("guests", async () => {
                if (
                  guests.length > 10 &&
                  !confirm(`${guests.length} file akan diunduh satu per satu. Lanjutkan?`)
                )
                  return;
                for (const g of guests) await one(guestRatio, g);
              })
            }
            className="px-2.5 py-1 rounded-full bg-[#D26230] text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
          >
            {busy === "guests" ? "Membuat..." : `Semua nama tamu (${guests.length})`}
          </button>
        </>
      )}
    </div>
  );
}
