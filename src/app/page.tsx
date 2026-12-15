"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Eye,
  Heart,
  SlidersHorizontal,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Header from "@/components/Header";
import HeroCarousel from "@/components/HeroCarousel";
import InvitationArtwork from "@/components/InvitationArtwork";
import BuyerDashboard from "@/components/BuyerDashboard";
import AdminDashboard from "@/components/AdminDashboard";
import Footer from "@/components/Footer";
import Testimonials from "@/components/Testimonials";
import { useStore } from "@/context/StoreContext";

export default function HomePage() {
  const {
    categories,
    products,
    catalogSource,
    promos,
    orders,
    isLoading,
    fetchAllData,
    currentUser,
    activeView,
    setActiveView,
    setAuthModalMode,
    searchQuery,
    setSearchQuery,
    likedIds,
    likedProducts,
    toggleLike,
    setSelectedProduct,
  } = useStore();

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">(
    "all"
  );
  const [sortBy, setSortBy] = useState<"popular" | "price_asc">("popular");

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
    .sort((a, b) =>
      sortBy === "price_asc"
        ? Number(a.price_digital) - Number(b.price_digital)
        : 0
    );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {activeView === "admin_dashboard" && currentUser?.role === "admin" ? (
        <main className="flex-1">
          <AdminDashboard
            currentUser={currentUser}
            categories={categories}
            products={products}
            promos={promos}
            orders={orders}
            onDataUpdated={fetchAllData}
          />
        </main>
      ) : activeView === "buyer_dashboard" &&
        currentUser?.role === "customer" ? (
        <main className="flex-1">
          <BuyerDashboard
            currentUser={currentUser}
            orders={orders}
            likedProducts={likedProducts}
            onSelectProduct={(product) => setSelectedProduct(product)}
            onExploreStore={() => setActiveView("store")}
            onOrdersUpdated={fetchAllData}
          />
        </main>
      ) : (
        <main className="flex-1">
          <HeroCarousel
            currentUser={currentUser}
            onOpenAuth={(mode) => setAuthModalMode(mode)}
            onChangeView={setActiveView}
          />

          <section
            id="explore"
            className="w-full px-8 lg:px-14 py-8 space-y-8"
          >
            <div className="flex items-center justify-between gap-5 flex-wrap py-2">
              <div className="flex items-center gap-3">
                <SlidersHorizontal className="w-6 h-6 text-[#D26230]" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as "popular" | "price_asc")
                  }
                  className="px-6 py-3.5 rounded-2xl text-base font-extrabold bg-[var(--bg-surface)] border border-[var(--border-subtle)] outline-none cursor-pointer"
                >
                  <option value="popular">Populer & Terkurasi</option>
                  <option value="price_asc">Harga Terendah</option>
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
                {filteredProducts.length} Desain Tersedia
              </span>
            </div>

            {isLoading ? (
              <div className="bloom-panel p-14 text-center text-base font-bold">
                Memuat galeri desain Invitas...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bloom-panel p-14 text-center space-y-3">
                <p className="text-base font-extrabold">
                  Tidak ada desain yang cocok dengan kata kunci pencarian.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId("all");
                    setSearchQuery("");
                  }}
                  className="bloom-pill-btn px-6 py-2.5 bg-[#D26230] text-white text-sm font-bold cursor-pointer"
                >
                  Reset Filter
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
                    <article key={product.id} className="group space-y-3">
                      <div className="shot-card aspect-[4/3] relative overflow-hidden">
                        <InvitationArtwork product={product} />

                        <div className="absolute inset-0 bg-gradient-to-t from-[#1E0924]/90 via-[#1E0924]/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-5 flex flex-col justify-between">
                          <div className="flex items-center justify-between">
                            <span className="px-3 py-1 rounded-full bg-white/90 text-[#3D1546] text-[10px] font-extrabold uppercase tracking-wider">
                              {categoryName}
                            </span>

                            <button
                              type="button"
                              onClick={() => toggleLike(Number(product.id))}
                              className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                                isLiked
                                  ? "bg-[#D26230] text-white"
                                  : "bg-white/90 text-[#3D1546] hover:bg-white"
                              }`}
                            >
                              <Heart
                                className={`w-4 h-4 ${
                                  isLiked ? "fill-current" : ""
                                }`}
                              />
                            </button>
                          </div>

                          <div className="flex items-end justify-between gap-3">
                            <div className="text-white">
                              <p className="text-sm font-extrabold line-clamp-1">
                                {product.title}
                              </p>
                              <p className="text-[11px] text-white/80">
                                Mulai{" "}
                                {formatRupiah(Number(product.price_digital))}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="bloom-pill-btn px-4 py-2 bg-[#D26230] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 shadow-lg"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Live Preview</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="px-1 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src="/images/invitas-symbol-small.svg"
                            alt="Invitas"
                            className="w-6 h-6 rounded-full bg-[#DFD1B8] p-1 shrink-0"
                          />
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="text-sm font-bold truncate hover:text-[#D26230] transition-colors cursor-pointer text-left"
                          >
                            {product.title}
                          </button>
                          <span className="px-2 py-0.5 rounded bg-[var(--bg-pill)] text-[10px] font-extrabold uppercase shrink-0">
                            {formatRupiah(Number(product.price_digital))}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs opacity-70 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleLike(Number(product.id))}
                            className="flex items-center gap-1 hover:text-[#D26230] cursor-pointer"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isLiked ? "fill-[#D26230] text-[#D26230]" : ""
                              }`}
                            />
                            <span className="font-semibold">
                              {isLiked ? "Disimpan" : "Simpan"}
                            </span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Bar Aksi Menuju Halaman Detail Explore & Paket Layanan */}
            <div className="pt-4 flex items-center justify-center gap-4 flex-wrap">
              <Link
                href="/explore"
                className="bloom-pill-btn px-8 py-4 bg-[#3D1546] dark:bg-[#D26230] text-white text-sm font-extrabold flex items-center gap-2.5 shadow-md hover:opacity-95"
              >
                <Sparkles className="w-4 h-4" />
                <span>Lihat Detail Template di Halaman Explore</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/paket-layanan"
                className="bloom-pill-btn px-8 py-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#D26230] text-sm font-extrabold flex items-center gap-2"
              >
                <span>Bandingkan Detail Paket Layanan</span>
                <ArrowRight className="w-4 h-4 text-[#D26230]" />
              </Link>
            </div>
          </section>

          <Testimonials />
        </main>
      )}

      <Footer />
    </div>
  );
}
