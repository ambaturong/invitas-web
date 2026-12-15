"use client";

import { useEffect, useState } from "react";
import { Quote } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { StarRow } from "./ReviewForm";

interface Testimonial {
  display_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

const INTERVAL_MS = 5000;

export default function Testimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [start, setStart] = useState(0);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(3);

  useEffect(() => {
    let alive = true;
    supabase.rpc("get_public_testimonials", { p_limit: 20 }).then(({ data, error }) => {
      if (alive && !error && Array.isArray(data)) setItems(data as Testimonial[]);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const update = () =>
      setPerView(window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (items.length <= perView || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setStart((s) => (s + 1) % items.length), INTERVAL_MS);
    return () => clearInterval(t);
  }, [items.length, perView, paused]);

  if (items.length === 0) return null;

  const visible = Array.from({ length: Math.min(perView, items.length) }, (_, i) => ({
    item: items[(start + i) % items.length],
    key: (start + i) % items.length,
  }));

  return (
    <section
      className="w-full px-8 lg:px-14 py-12 space-y-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="text-center space-y-1">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#D26230]">
          Kata Pelanggan
        </p>
        <h2 className="text-2xl lg:text-3xl font-extrabold">Testimoni Pelanggan Invitas</h2>
      </div>

      <div
        className={`grid gap-5 ${
          perView === 3 ? "grid-cols-3" : perView === 2 ? "grid-cols-2" : "grid-cols-1"
        }`}
      >
        {visible.map(({ item, key }) => (
          <figure
            key={`${key}-${start}`}
            className="anim-modal rounded-[22px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-3 flex flex-col"
          >
            <Quote className="w-6 h-6 text-[#D26230]" />
            <blockquote className="text-sm leading-relaxed opacity-90 flex-1">
              “{item.comment}”
            </blockquote>
            <figcaption className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs font-extrabold">{item.display_name}</span>
              <StarRow rating={item.rating} />
            </figcaption>
          </figure>
        ))}
      </div>

      {items.length > perView && (
        <div className="flex items-center justify-center gap-1.5">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Testimoni ${i + 1}`}
              onClick={() => setStart(i)}
              className={`h-1.5 rounded-full cursor-pointer transition-all ${
                i === start ? "w-5 bg-[#D26230]" : "w-1.5 bg-[var(--border-subtle)]"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
