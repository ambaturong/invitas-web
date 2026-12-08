"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowUpRight,
  Users,
  Heart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { UserProfile, ActiveViewType } from "@/lib/types";

interface HeroCarouselProps {
  currentUser: UserProfile | null;
  onOpenAuth: (mode: "login" | "signup") => void;
  onChangeView: (view: ActiveViewType) => void;
}

const SLIDES = [
  {
    id: 0,
    tagIcon: "sparkles" as const,
    badge: "Kurasi Desain Undangan Digital & Cetak Fisik",
    titlePrefix: "Merangkai Kala,",
    titleHighlight: "Mengukir Makna",
    titleSuffix: "dalam Setiap Lembar Undangan.",
    description:
      "Jelajahi karya undangan terkurasi untuk pernikahan, acara keluarga, seminar kampus, konser, hingga turnamen olahraga. Ubah teks acara dan uji proporsi 1:1 dan 9:16 secara langsung.",
    ctaLabel: "Jelajahi Karya",
    ctaHref: "/explore",
    image: "/images/banners/slide-studio.jpg",
    imageAlt: "Invitas Studio Kurasi Undangan",
    imagePosition: "object-center",
    captionLabel: "Invitas Studio",
    captionTitle: "Digital & Cetak Terkurasi",
    pillText: "1:1 • 9:16",
  },
  {
    id: 1,
    tagIcon: "users" as const,
    badge: "Otomatisasi Daftar Tamu Tanpa Ribet",
    titlePrefix: "Pusing dengan ratusan nama undangan?",
    titleHighlight: "Serahkan pada kami, Invitas solusinya.",
    titleSuffix: "",
    description:
      "Cukup unggah daftar tamu lewat file .CSV atau .TXT—sistem Invitas langsung memasangkan nama setiap penerima ke kartu undangan digital maupun cetak fisik secara otomatis dan presisi.",
    ctaLabel: "Lihat Paket Layanan",
    ctaHref: "/paket-layanan",
    image: "/images/banners/slide-tamu.jpg",
    imageAlt: "Pusing dengan ratusan nama undangan",
    imagePosition: "object-center",
    captionLabel: "Import CSV & TXT",
    captionTitle: "Ratusan Nama Tamu Otomatis",
    pillText: "Anti Ribet",
  },
  {
    id: 2,
    tagIcon: "heart" as const,
    badge: "Koleksi Eksklusif Pernikahan & Resepsi",
    titlePrefix: "Dengan Invitas,",
    titleHighlight: "Undang semuanya ke momen sakralmu.",
    titleSuffix: "",
    description:
      "Bagikan kebahagiaan hari pernikahan lewat desain undangan yang hangat, elegan, dan berkesan—tersedia dalam format digital siap sebar maupun cetak fisik bertekstur mewah dalam satu pesanan.",
    ctaLabel: "Lihat Desain Pernikahan",
    ctaHref: "/explore",
    image: "/images/banners/slide-pernikahan.jpg",
    imageAlt: "Dengan Invitas, Undang semuanya ke momen sakralmu",
    imagePosition: "object-top",
    captionLabel: "Wedding Series",
    captionTitle: "Kesan Pertama yang Tak Terlupakan",
    pillText: "Paket Bundling",
  },
];

export default function HeroCarousel({
  currentUser,
  onOpenAuth,
  onChangeView,
}: HeroCarouselProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused || dragStartX.current !== null) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setActiveSlide((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % SLIDES.length);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    dragStartX.current = e.clientX;
    setIsPaused(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    setDragOffset(e.clientX - dragStartX.current);
  };

  const handlePointerUp = () => {
    if (dragStartX.current === null) return;
    const threshold = 60;
    if (dragOffset <= -threshold) {
      handleNext();
    } else if (dragOffset >= threshold) {
      handlePrev();
    }
    dragStartX.current = null;
    setDragOffset(0);
    setIsPaused(false);
  };

  return (
    <section
      className="w-full px-8 lg:px-14 pt-8 pb-6 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        if (dragStartX.current === null) setIsPaused(false);
      }}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="rounded-[28px] bg-[#DFD1B8]/65 dark:bg-[#2B1032] border border-[var(--border-subtle)] py-10 relative overflow-hidden shadow-lg cursor-grab active:cursor-grabbing touch-pan-y"
      >
        {/* Track Horizontal Smooth Slide + Drag/Swipe */}
        <div
          className="hero-slide-track"
          style={{
            transform: `translate3d(calc(-${activeSlide * 100}% + ${dragOffset}px), 0, 0)`,
            transition:
              dragStartX.current !== null
                ? "none"
                : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {SLIDES.map((slide) => (
            <div
              key={slide.id}
              className="w-full shrink-0 px-12 lg:px-16 min-h-[430px] grid grid-cols-12 gap-10 items-center"
            >
              {/* Kolom Kiri */}
              <div className="col-span-12 lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold">
                  {slide.tagIcon === "sparkles" && (
                    <Sparkles className="w-3.5 h-3.5 text-[#D26230]" />
                  )}
                  {slide.tagIcon === "users" && (
                    <Users className="w-3.5 h-3.5 text-[#D26230]" />
                  )}
                  {slide.tagIcon === "heart" && (
                    <Heart className="w-3.5 h-3.5 text-[#D26230] fill-current" />
                  )}
                  <span>{slide.badge}</span>
                </div>

                <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.14]">
                  {slide.titlePrefix}{" "}
                  <span className="text-[#D26230]">{slide.titleHighlight}</span>
                  {slide.titleSuffix ? ` ${slide.titleSuffix}` : ""}
                </h1>

                <p className="text-base opacity-80 max-w-2xl leading-relaxed">
                  {slide.description}
                </p>

                <div className="flex items-center gap-3 pt-2">
                  <Link
                    href={slide.ctaHref}
                    className="bloom-pill-btn px-7 py-3.5 bg-[#3D1546] dark:bg-[#D26230] text-white text-sm font-extrabold flex items-center gap-2 shadow-md hover:opacity-95"
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>

                  {!currentUser ? (
                    <button
                      type="button"
                      onClick={() => onOpenAuth("signup")}
                      className="bloom-pill-btn px-6 py-3.5 bg-[var(--bg-surface)] text-sm font-extrabold border border-[var(--border-subtle)] hover:border-[var(--border-strong)] cursor-pointer"
                    >
                      Daftar Akun Gratis
                    </button>
                  ) : (
                    currentUser.role === "customer" && (
                      <button
                        type="button"
                        onClick={() => onChangeView("buyer_dashboard")}
                        className="bloom-pill-btn px-6 py-3.5 bg-[var(--bg-surface)] text-sm font-extrabold border border-[var(--border-subtle)] hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        Buka Dashboard Saya
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Kolom Kanan: Frame Foto Seragam */}
              <div className="col-span-12 lg:col-span-5 flex justify-end pointer-events-none">
                <div className="w-full max-w-[540px] aspect-[8/5] rounded-[24px] overflow-hidden border border-[var(--border-subtle)] shadow-xl relative bg-[#3D1546]">
                  <img
                    src={slide.image}
                    alt={slide.imageAlt}
                    draggable={false}
                    className={`w-full h-full object-cover ${slide.imagePosition}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E0924]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3 text-white">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-[#DFD1B8] font-bold">
                        {slide.captionLabel}
                      </p>
                      <p className="text-sm font-extrabold mt-0.5">
                        {slide.captionTitle}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#D26230] text-[11px] font-extrabold shrink-0">
                      {slide.pillText}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Kontrol Panah & Indikator Bulet-Bulet di Tengah Bawah */}
        <div className="pt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Slide Sebelumnya"
            className="w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#D26230] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5">
            {SLIDES.map((item) => {
              const isActive = activeSlide === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Slide ${item.id + 1}`}
                  onClick={() => setActiveSlide(item.id)}
                  className={`h-3 rounded-full transition-all duration-500 cursor-pointer ${
                    isActive
                      ? "w-8 bg-[#D26230]"
                      : "w-3 bg-[#3D1546]/30 dark:bg-[#DFD1B8]/30 hover:bg-[#D26230]/60"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Slide Berikutnya"
            className="w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#D26230] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
