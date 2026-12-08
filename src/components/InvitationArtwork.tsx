"use client";

import { useState } from "react";
import { Product } from "@/lib/types";
import { templateForTheme, defaultValues } from "@/lib/templates";
import TemplateCanvas from "./TemplateCanvas";

interface InvitationArtworkProps {
  product: Product;
}

export default function InvitationArtwork({ product }: InvitationArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const template = templateForTheme(product.live_preview_theme);

  if (template) {
    return (
      <TemplateCanvas
        template={template}
        values={defaultValues(template)}
        ratio="tile"
        label={product.title}
        className="w-full h-full object-cover"
      />
    );
  }

  const imgSrc = product.preview_image?.trim() || "";
  const isCustomRenderableImage =
    imgSrc.length > 0 &&
    !imgSrc.startsWith("/images/placeholder-") &&
    !imgFailed;

  if (isCustomRenderableImage) {
    return (
      <img
        src={imgSrc}
        alt={product.title}
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    );
  }

  const theme = product.live_preview_theme || "classic";

  if (theme === "wedding-classic" || theme === "botanical-plum") {
    return (
      <div className="w-full h-full bg-[#3D1546] text-[#DFD1B8] p-6 flex items-center justify-center relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full border border-[#DFD1B8]/20" />
        <div className="absolute -left-8 -bottom-8 w-36 h-36 rounded-full bg-[#D26230]/25" />
        <div className="w-44 h-56 rounded-t-full border border-[#DFD1B8]/50 bg-[#2A0D31] p-4 flex flex-col items-center justify-between text-center shadow-xl transition-transform duration-300 group-hover:scale-105">
          <span className="text-[8px] uppercase tracking-[0.25em] text-[#D26230] font-bold">
            The Wedding Of
          </span>
          <div>
            <p className="font-serif italic text-xl leading-tight">
              Raka &<br />Nadira
            </p>
            <div className="w-8 h-px bg-[#DFD1B8]/40 mx-auto my-2" />
            <p className="text-[9px] tracking-widest opacity-80">19 . 12 . 2026</p>
          </div>
          <span className="text-[8px] uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-[#DFD1B8]/30">
            Jakarta
          </span>
        </div>
      </div>
    );
  }

  if (theme === "academic-clean" || theme === "academic-grid") {
    return (
      <div className="w-full h-full bg-[#EFE7D8] text-[#3D1546] p-6 flex items-center justify-center relative overflow-hidden">
        <div className="w-52 h-52 bg-white border border-[#3D1546]/25 rounded-xl p-4 flex flex-col justify-between shadow-lg transition-transform duration-300 group-hover:scale-105">
          <div className="flex items-center justify-between border-b border-[#3D1546]/15 pb-2">
            <span className="text-[8px] font-extrabold uppercase tracking-widest text-[#D26230]">
              Simposium 2026
            </span>
            <span className="w-2 h-2 rounded-full bg-[#3D1546]" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold leading-snug">
              Inovasi Digital & Desain Berkelanjutan
            </h4>
            <p className="text-[9px] opacity-70 mt-1">
              Auditorium Utama • 09.00 WIB
            </p>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#3D1546]/15 text-[8px] font-bold">
            <span>VIP INVITATION</span>
            <span className="px-2 py-0.5 rounded-full bg-[#3D1546] text-[#DFD1B8]">
              E-PASS
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (theme === "entertainment-bold" || theme === "concert-poster") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#3D1546] via-[#5A1E43] to-[#D26230] text-[#FAF7F2] p-6 flex items-center justify-center relative overflow-hidden">
        <div className="w-48 h-56 rounded-2xl bg-[#18071D]/90 backdrop-blur border border-white/15 p-4 flex flex-col justify-between shadow-2xl transition-transform duration-300 group-hover:scale-105">
          <div className="flex justify-between items-center">
            <span className="px-2 py-0.5 rounded-full bg-[#D26230] text-[8px] font-extrabold uppercase">
              VIP Access
            </span>
            <span className="text-[9px] opacity-70">VOL. 04</span>
          </div>
          <div className="my-auto">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#DFD1B8]">
              Intimate Session
            </p>
            <h4 className="text-lg font-extrabold tracking-tight leading-none mt-1">
              GEMA
              <br />
              PANGGUNG
            </h4>
          </div>
          <div className="text-[8px] opacity-80 flex justify-between border-t border-white/15 pt-2">
            <span>SABTU • 20.00</span>
            <span>TEATER JAKARTA</span>
          </div>
        </div>
      </div>
    );
  }

  if (theme === "sport-energetic" || theme === "sports-dynamic") {
    return (
      <div className="w-full h-full bg-[#D26230] text-white p-6 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#3D1546_1.5px,transparent_1.5px)] [background-size:14px_14px]" />
        <div className="w-52 h-52 rounded-2xl bg-[#3D1546] text-[#DFD1B8] p-4 flex flex-col justify-between shadow-xl transition-transform duration-300 group-hover:scale-105">
          <span className="text-[8px] font-extrabold uppercase tracking-[0.2em] text-[#D26230]">
            Official Invitation
          </span>
          <div>
            <h4 className="text-base font-extrabold uppercase tracking-tight leading-tight text-white">
              Gelanggang
              <br />
              Juara Cup
            </h4>
            <p className="text-[9px] opacity-80 mt-1">
              Opening Ceremony & VIP Box
            </p>
          </div>
          <div className="flex items-center justify-between text-[8px] font-bold bg-white/10 px-2.5 py-1.5 rounded-lg">
            <span>STADION MADYA</span>
            <span className="text-[#D26230]">PASS #01</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#DFD1B8] text-[#3D1546] p-6 flex items-center justify-center relative overflow-hidden">
      <div className="absolute -left-10 -top-10 w-40 h-40 rounded-full bg-[#D26230]/15" />
      <div className="w-44 h-56 rounded-2xl bg-[#FAF7F2] border border-[#3D1546]/20 p-4 flex flex-col items-center justify-between text-center shadow-lg transition-transform duration-300 group-hover:scale-105">
        <span className="text-[8px] font-extrabold uppercase tracking-[0.22em] text-[#D26230]">
          Undangan Resmi
        </span>
        <div>
          <p className="text-base font-extrabold leading-tight">
            {product.title}
          </p>
          <div className="w-8 h-0.5 bg-[#D26230] mx-auto my-2 rounded-full" />
          <p className="text-[9px] opacity-75">Merangkai Kala, Mengukir Makna</p>
        </div>
        <span className="text-[8px] font-bold px-3 py-1 rounded-full bg-[#DFD1B8] text-[#3D1546]">
          1:1 • 9:16
        </span>
      </div>
    </div>
  );
}
