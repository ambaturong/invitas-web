"use client";

import { useEffect, useState } from "react";
import {
  SITE_SETTING_DEFAULTS,
  SiteSettings,
  fetchSiteSettings,
} from "@/lib/siteSettings";
import Link from "next/link";
import {
  Eye,
  Heart,
  SlidersHorizontal,
  Sparkles,
  Layers,
  Printer,
  Package,
  CheckCircle2,
  ChevronRight,
  MonitorSmartphone,
} from "lucide-react";
import Header from "@/components/Header";
import HeroCarousel from "@/components/HeroCarousel";
import InvitationArtwork from "@/components/InvitationArtwork";
import Footer from "@/components/Footer";
import { useStore } from "@/context/StoreContext";
import { templateForTheme } from "@/lib/templates";

export default function ExplorePage() {
  const [paketPrices, setPaketPrices] = useState<SiteSettings>({
    ...SITE_SETTING_DEFAULTS,
  });

  useEffect(() => {
    let active = true;
    fetchSiteSettings().then((s) => {
      if (active) setPaketPrices(s);
    });
    return () => {
      active = false;
    };
  }, []);

  const {
    categories,
    catalogSource,
    isLoading,
    searchQuery,
    setSearchQuery,
    likedIds,
    toggleLike,
    setSelectedProduct,
    currentUser,
    setAuthModalMode,
    setActiveView,
  } = useStore();

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">(
    "all"
  );
  const [sortBy, setSortBy] = useState<
    "popular" | "price_asc" | "price_desc"
  >("popular");

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);

  const filteredProducts = catalogSource
    .filter((product) => {
      const matchesCategory =
        selectedCategoryId === "all" ||
        Number(product.category_id) === Number(selectedCategoryId);
      const matchesSearch =
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.description || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price_asc")
        return Number(a.price_digital) - Number(b.price_digital);
      if (sortBy === "price_desc")
        return Number(b.price_digital) - Number(a.price_digital);
      return 0;
    });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <HeroCarousel
        currentUser={currentUser}
        onOpenAuth={(mode) => setAuthModalMode(mode)}
        onChangeView={setActiveView}
      />

      <main className="flex-1 w-full px-8 lg:px-14 py-6 space-y-10">
        {/* Header & Breadcrumb Halaman Explore */}
        <section className="rounded-[28px] bg-[#DFD1B8]/65 dark:bg-[#2B1032] border border-[var(--border-subtle)] px-10 lg:px-14 py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-bold opacity-75">
              <Link href="/" className="hover:text-[#D26230]">
                Beranda
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#D26230]">Explore Template</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Katalog Lengkap{" "}
              <span className="text-[#D26230]">Template Undangan</span>
            </h1>

            <p className="text-base opacity-80 leading-relaxed">
              Pilih template favoritmu, lihat rincian harga paket{" "}
              <strong>Digital, Fisik Cetak, maupun Bundling</strong>, lalu
              klik <strong>Kustomisasi & Live Preview</strong> untuk mengubah
              teks acara, rasio kanvas (1:1 dan 9:16), dan daftar tamu massal.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <div className="px-5 py-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1">
              <p className="text-xs font-bold opacity-65">Rasio Kanvas</p>
              <p className="text-base font-extrabold flex items-center gap-2">
                <MonitorSmartphone className="w-4 h-4 text-[#D26230]" />
                <span>1:1 • 9:16</span>
              </p>
            </div>
            <div className="px-5 py-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1">
              <p className="text-xs font-bold opacity-65">Otomatisasi Tamu</p>
              <p className="text-base font-extrabold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D26230]" />
                <span>Support .CSV & .TXT</span>
              </p>
            </div>
          </div>
        </section>

        {/* Filter Bar Kategori & Urutan Besar */}
        <section className="space-y-8">
          <div className="flex items-center justify-between gap-5 flex-wrap py-2">
            <div className="flex items-center gap-3">
              <SlidersHorizontal className="w-6 h-6 text-[#D26230]" />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | "popular"
                      | "price_asc"
                      | "price_desc"
                  )
                }
                className="px-6 py-3.5 rounded-2xl text-base font-extrabold bg-[var(--bg-surface)] border border-[var(--border-subtle)] outline-none cursor-pointer"
              >
                <option value="popular">Pilihan studio</option>
                <option value="price_asc">Harga Digital Terendah</option>
                <option value="price_desc">Harga Digital Tertinggi</option>
              </select>
            </div>

            <div className="flex items-center gap-3 flex-wrap justify-center">
              <button
                type="button"
                onClick={() => setSelectedCategoryId("all")}
                className={`bloom-pill-btn px-7 py-3.5 text-base font-extrabold cursor-pointer ${
                  selectedCategoryId === "all"
                    ? "bg-[#3D1546] dark:bg-[#D26230] text-white shadow-sm"
                    : "hover:bg-[var(--bg-pill)]"
                }`}
              >
                Discover
              </button>

              {categories
                .filter((cat) =>
                  catalogSource.some(
                    (pr) => Number(pr.category_id) === Number(cat.id)
                  )
                )
                .map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(Number(cat.id))}
                  className={`bloom-pill-btn px-7 py-3.5 text-base font-extrabold cursor-pointer ${
                    Number(selectedCategoryId) === Number(cat.id)
                      ? "bg-[#3D1546] dark:bg-[#D26230] text-white shadow-sm"
                      : "hover:bg-[var(--bg-pill)]"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <span className="text-base font-extrabold opacity-85">
              {filteredProducts.length} Template Tersedia
            </span>
          </div>

          {/* Grid Kartu Template Detail */}
          {isLoading ? (
            <div className="bloom-panel p-14 text-center text-base font-bold">
              Memuat katalog template Invitas...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bloom-panel p-14 text-center space-y-3">
              <p className="text-lg font-extrabold">
                Tidak ada template yang cocok dengan pencarianmu.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryId("all");
                  setSearchQuery("");
                }}
                className="bloom-pill-btn px-6 py-3 bg-[#D26230] text-white text-sm font-extrabold cursor-pointer"
              >
                Tampilkan Semua Template
              </button>
            </div>
          ) : (
            <div className="stagger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8">
              {filteredProducts.map((product, idx) => {
                const categoryName =
                  categories.find(
                    (c) => Number(c.id) === Number(product.category_id)
                  )?.name || "Koleksi Studio";
                const isLiked = likedIds.includes(Number(product.id));

                return (
                  <article
                    key={product.id}
                    className="bloom-panel overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      <div className="aspect-[4/3] relative overflow-hidden border-b border-[var(--border-subtle)]">
                        <InvitationArtwork product={product} />

                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                          <span className="px-3.5 py-1 rounded-full bg-[#3D1546]/90 text-white text-xs font-extrabold tracking-wide shadow">
                            {categoryName}
                          </span>

                          <button
                            type="button"
                            onClick={() => toggleLike(Number(product.id))}
                            title="Simpan ke Favorit"
                            className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-colors shadow ${
                              isLiked
                                ? "bg-[#D26230] text-white"
                                : "bg-white/95 text-[#3D1546] hover:bg-white"
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                isLiked ? "fill-current" : ""
                              }`}
                            />
                          </button>
                        </div>

                        <div className="absolute bottom-3 left-3.5 flex items-center gap-1.5">
                          {(() => {
                            const tpl = templateForTheme(product.live_preview_theme);
                            const list = tpl?.ratios ?? ["9:16", "1:1"];
                            return list.map((ratio) => (
                              <span
                                key={ratio}
                                title={ratio === tpl?.nativeRatio ? "Rasio asli desain" : "Hasil modifikasi rasio"}
                                className="px-2.5 py-0.5 rounded-md bg-black/70 text-white text-[11px] font-bold backdrop-blur-sm"
                              >
                                {ratio}
                                {ratio === tpl?.nativeRatio ? " · asli" : ""}
                              </span>
                            ));
                          })()}
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-lg font-extrabold leading-snug group-hover:text-[#D26230] transition-colors">
                            {product.title}
                          </h2>                        </div>

                        <p className="text-xs leading-relaxed opacity-80 min-h-[48px]">
                          {product.description ||
                            "Desain undangan modern siap kustomisasi untuk format digital maupun cetak fisik dengan label nama tamu otomatis."}
                        </p>

                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <div className="p-2.5 rounded-xl bg-[var(--bg-pill)] space-y-0.5">
                            <p className="text-[10px] font-bold opacity-70 flex items-center gap-1">
                              <Layers className="w-3 h-3 text-[#D26230]" />
                              <span>Digital</span>
                            </p>
                            <p className="text-xs font-extrabold">
                              {formatRupiah(Number(product.price_digital))}
                            </p>
                          </div>

                          <div className="p-2.5 rounded-xl bg-[var(--bg-pill)] space-y-0.5">
                            <p className="text-[10px] font-bold opacity-70 flex items-center gap-1">
                              <Printer className="w-3 h-3 text-[#D26230]" />
                              <span>Cetak</span>
                            </p>
                            <p className="text-xs font-extrabold">
                              {formatRupiah(paketPrices.paket_fisik_per_pcs)}
                              <span className="text-[9px] font-normal"> /pcs</span>
                            </p>
                          </div>

                          <div className="p-2.5 rounded-xl bg-[#D26230]/15 border border-[#D26230]/30 space-y-0.5">
                            <p className="text-[10px] font-extrabold text-[#D26230] flex items-center gap-1">
                              <Package className="w-3 h-3" />
                              <span>Bundling</span>
                            </p>
                            <p className="text-xs font-extrabold">
                              {formatRupiah(paketPrices.paket_bundling_per_pcs)}
                              <span className="text-[9px] font-normal"> /pcs</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="bloom-pill-btn w-full py-3.5 bg-[#3D1546] dark:bg-[#D26230] text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer hover:opacity-95 shadow-sm"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Kustomisasi & Live Preview</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
