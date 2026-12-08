"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Moon,
  Sun,
  ShoppingBag,
  ShieldCheck,
  Store,
  Search,
  LogOut,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function Header() {
  const {
    searchQuery,
    setSearchQuery,
    cart,
    currentUser,
    activeView,
    setActiveView,
    setIsCartOpen,
    setAuthModalMode,
    handleLogout,
  } = useStore();

  const [isDark, setIsDark] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const savedTheme = localStorage.getItem("invitas-theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("invitas-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("invitas-theme", "light");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveView("store");
    if (pathname !== "/explore") {
      router.push("/explore");
    }
  };

  const isAdmin = currentUser?.role === "admin";
  const cartCount = cart.length;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
      <div className="w-full px-8 lg:px-14 h-24 flex items-center justify-between gap-8">
        {/* Kiri: Logo + Navigasi Multi-Page */}
        <div className="flex items-center gap-10 shrink-0">
          <Link
            href="/"
            onClick={() => setActiveView(isAdmin ? "admin_dashboard" : "store")}
            className="flex items-center cursor-pointer"
          >
            <img
              src="/images/invitas-horizontal.svg"
              alt="Invitas"
              width={172}
              className="block dark:hidden"
            />
            <img
              src="/images/invitas-horizontal-reversed.svg"
              alt="Invitas"
              width={172}
              className="hidden dark:block"
            />
          </Link>

          <nav className="flex items-center gap-8 text-base font-bold text-[var(--ink-primary)]">
            <Link
              href="/explore"
              onClick={() => setActiveView("store")}
              className={`transition-colors py-1 border-b-2 ${
                pathname === "/explore"
                  ? "text-[#D26230] border-[#D26230]"
                  : "border-transparent hover:text-[#D26230]"
              }`}
            >
              Explore
            </Link>
            <Link
              href="/paket-layanan"
              onClick={() => setActiveView("store")}
              className={`transition-colors py-1 border-b-2 ${
                pathname === "/paket-layanan"
                  ? "text-[#D26230] border-[#D26230]"
                  : "border-transparent hover:text-[#D26230]"
              }`}
            >
              Paket Layanan
            </Link>
            <Link
              href="/hubungi-kami"
              onClick={() => setActiveView("store")}
              className={`transition-colors py-1 border-b-2 ${
                pathname === "/hubungi-kami"
                  ? "text-[#D26230] border-[#D26230]"
                  : "border-transparent hover:text-[#D26230]"
              }`}
            >
              Hubungi Kami
            </Link>
          </nav>
        </div>

        {/* Tengah: Search Bar Besar */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl">
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari desain pernikahan, seminar, konser..."
              className="w-full h-13 pl-6 pr-14 rounded-full text-sm font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] focus:bg-[var(--bg-surface)] outline-none transition-all"
            />
            <button
              type="submit"
              title="Cari Template"
              className="absolute right-2 w-9 h-9 rounded-full bg-[#D26230] text-white flex items-center justify-center cursor-pointer hover:opacity-90"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Kanan: Utilitas & Login / Signup */}
        <div className="flex items-center gap-3.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? "Beralih ke Light Mode" : "Beralih ke Dark Mode"}
            className="bloom-pill-btn w-12 h-12 bg-[var(--bg-pill)] hover:bg-[#DFD1B8] dark:hover:bg-[#3D1546] flex items-center justify-center cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-5 h-5 text-[#DFD1B8]" />
            ) : (
              <Moon className="w-5 h-5 text-[#3D1546]" />
            )}
          </button>

          {!isAdmin && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="bloom-pill-btn h-12 px-5 bg-[var(--bg-pill)] hover:bg-[#DFD1B8] dark:hover:bg-[#3D1546] text-sm font-extrabold flex items-center gap-2.5 cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5 text-[#D26230]" />
              <span>Keranjang</span>
              {cartCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#D26230] text-white text-xs font-extrabold">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          <div className="h-7 w-px bg-[var(--border-subtle)] mx-1" />

          {!currentUser ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setAuthModalMode("login")}
                className="bloom-pill-btn h-12 px-5 text-sm font-extrabold hover:text-[#D26230] cursor-pointer"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => setAuthModalMode("signup")}
                className="bloom-pill-btn h-12 px-7 bg-[#3D1546] dark:bg-[#D26230] text-white text-sm font-extrabold hover:opacity-90 flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>Sign up</span>
              </button>
            </div>
          ) : isAdmin ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveView(
                    activeView === "admin_dashboard" ? "store" : "admin_dashboard"
                  );
                  if (pathname !== "/") router.push("/");
                }}
                className="bloom-pill-btn h-12 px-5 bg-[var(--bg-pill)] hover:border-[var(--border-strong)] border border-transparent text-sm font-extrabold flex items-center gap-2 cursor-pointer"
              >
                {activeView === "admin_dashboard" && pathname === "/" ? (
                  <>
                    <Store className="w-4 h-4 text-[#D26230]" />
                    <span>Pratinjau Katalog</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-[#D26230]" />
                    <span>Dashboard Admin</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full bg-[#3D1546] text-[#DFD1B8]">
                <div className="w-8 h-8 rounded-full bg-[#D26230] text-white text-sm font-extrabold flex items-center justify-center">
                  A
                </div>
                <div className="text-left pr-1">
                  <p className="text-sm font-bold leading-none text-white">
                    {currentUser.fullName}
                  </p>
                  <p className="text-[11px] text-[#DFD1B8]/80 leading-tight">
                    Admin Studio
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar Akun Admin"
                  className="p-2 rounded-full hover:bg-white/10 text-[#DFD1B8] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveView(
                    activeView === "buyer_dashboard" ? "store" : "buyer_dashboard"
                  );
                  if (pathname !== "/") router.push("/");
                }}
                className={`bloom-pill-btn h-12 px-5 text-sm font-extrabold flex items-center gap-2 cursor-pointer border ${
                  activeView === "buyer_dashboard" && pathname === "/"
                    ? "bg-[#3D1546] dark:bg-[#D26230] text-white border-transparent"
                    : "bg-[var(--bg-pill)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                {activeView === "buyer_dashboard" && pathname === "/" ? (
                  <>
                    <Store className="w-4 h-4" />
                    <span>Katalog Undangan</span>
                  </>
                ) : (
                  <>
                    <LayoutDashboard className="w-4 h-4 text-[#D26230]" />
                    <span>Dashboard Pembeli</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2.5 pl-2.5 pr-2 py-1.5 rounded-full bg-[#DFD1B8]/65 dark:bg-[#3D1546] border border-[var(--border-subtle)]">
                <div className="w-8 h-8 rounded-full bg-[#3D1546] dark:bg-[#D26230] text-white text-sm font-extrabold flex items-center justify-center">
                  {currentUser.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="text-left pr-1">
                  <p className="text-sm font-bold leading-none max-w-[130px] truncate">
                    {currentUser.fullName}
                  </p>
                  <p className="text-[11px] opacity-70 leading-tight">
                    Akun Pembeli
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar Akun"
                  className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-red-600 dark:text-red-400 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
