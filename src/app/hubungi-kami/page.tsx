"use client";

import Link from "next/link";
import {
  Sparkles,
  History,
  Target,
  Phone,
  ArrowUpRight,
  Layers,
  HeartHandshake,
  CheckCircle2,
  MapPin,
  Clock,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const ADMIN_WHATSAPP = "6285839152149";
const INSTAGRAM_HANDLE = "@invitas.studio";
const INSTAGRAM_URL = "https://instagram.com/invitas.studio";

export default function HubungiKamiPage() {
  const waConsultUrl = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(
    "Halo Admin Invitas! Saya ingin berkonsultasi mengenai desain dan pemesanan undangan di Invitas."
  )}`;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero & Tentang Invitas */}
        <section className="w-full px-8 lg:px-14 pt-10 pb-8">
          <div className="rounded-[28px] bg-[#DFD1B8]/65 dark:bg-[#2B1032] border border-[var(--border-subtle)] px-12 py-12 grid grid-cols-12 gap-10 items-center">
            <div className="col-span-8 space-y-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#D26230]" />
                <span>Tentang Invitas & Kontak Resmi</span>
              </div>

              <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.14]">
                Tentang <span className="text-[#D26230]">Invitas</span> —{" "}
                Merangkai Kala, Mengukir Makna.
              </h1>

              <p className="text-sm lg:text-base opacity-85 leading-relaxed max-w-2xl">
                <strong>Invitas</strong> adalah studio kurasi desain dan layanan
                produksi undangan digital maupun cetak fisik yang dirancang
                untuk merayakan berbagai momen penting kehidupan. Mulai dari
                pernikahan dan lamaran, syukuran keluarga dan khitanan, seminar
                akademik, konser hiburan, hingga turnamen olahraga—setiap
                lembar undangan kami susun dengan sentuhan tipografi editorial
                yang hangat, berkarakter, dan personal.
              </p>

              <div className="flex items-center gap-3 pt-1">
                <a
                  href="#kontak-resmi"
                  className="bloom-pill-btn px-7 py-3.5 bg-[#3D1546] dark:bg-[#D26230] text-white text-xs font-extrabold flex items-center gap-2 shadow-md"
                >
                  <span>Hubungi Studio Sekarang</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <Link
                  href="/#explore"
                  className="bloom-pill-btn px-6 py-3.5 bg-[var(--bg-surface)] text-xs font-extrabold border border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                >
                  Lihat Katalog Desain
                </Link>
              </div>
            </div>

            <div className="col-span-4 flex justify-end">
              <div className="w-72 h-72 rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-xl p-8 flex flex-col items-center justify-center text-center space-y-3">
                <img
                  src="/images/invitas-stacked.svg"
                  alt="Invitas Studio"
                  className="h-36 w-auto block dark:hidden"
                />
                <img
                  src="/images/invitas-stacked-reversed.svg"
                  alt="Invitas Studio"
                  className="h-36 w-auto hidden dark:block"
                />
                <p className="text-[11px] font-bold opacity-70">
                  Kurasi Desain Digital & Cetak Fisik
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Sejarah & Tujuan Invitas */}
        <section className="w-full px-8 lg:px-14 py-6 grid grid-cols-12 gap-8 items-stretch">
          {/* Sejarah Invitas */}
          <article className="col-span-12 lg:col-span-6 bloom-panel p-8 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-pill)] text-xs font-extrabold text-[#D26230]">
                <History className="w-4 h-4" />
                <span>Sejarah Invitas</span>
              </div>

              <h2 className="text-2xl lg:text-3xl font-extrabold leading-snug">
                Berawal dari Keinginan Menyatukan Keindahan Cetak dan Kemudahan
                Digital
              </h2>

              <div className="space-y-3 text-xs lg:text-sm opacity-85 leading-relaxed">
                <p>
                  <strong>Invitas</strong> lahir dari pengamatan sederhana di
                  Tangerang dan Jakarta: banyak penyelenggara acara harus
                  menghadapi dua proses yang terpisah saat menyiapkan undangan.
                  Di satu sisi, undangan digital sering terasa terlalu kaku dan
                  seragam; di sisi lain, pemesanan undangan cetak fisik kerap
                  memakan waktu revisi yang panjang tanpa pratinjau visual yang
                  jelas.
                </p>
                <p>
                  Berangkat dari latar belakang desain komunikasi visual dan
                  pengembangan web modern, tim kami membangun{" "}
                  <strong>Invitas</strong> sebagai ruang kurasi terpadu. Di
                  sini, setiap karya tidak hanya dipajang sebagai gambar statis,
                  melainkan dapat langsung diuji dalam berbagai rasio layar (
                  <strong>1:1 dan 9:16</strong>) serta dipadukan dengan
                  daftar nama tamu secara otomatis sebelum masuk ke tahap
                  produksi.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[var(--border-subtle)]">
              <div className="p-3.5 rounded-2xl bg-[var(--bg-pill)]">
                <p className="text-xs font-extrabold text-[#D26230]">Tahap 01</p>
                <p className="text-xs font-bold mt-1">Kurasi Tipografi</p>
                <p className="text-[11px] opacity-75 mt-0.5">
                  Rancangan visual hangat untuk tiap kategori acara.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[var(--bg-pill)]">
                <p className="text-xs font-extrabold text-[#D26230]">Tahap 02</p>
                <p className="text-xs font-bold mt-1">Live Preview</p>
                <p className="text-[11px] opacity-75 mt-0.5">
                  Uji teks & rasio layar secara langsung sebelum pesan.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[var(--bg-pill)]">
                <p className="text-xs font-extrabold text-[#D26230]">Tahap 03</p>
                <p className="text-xs font-bold mt-1">Produksi Terpadu</p>
                <p className="text-[11px] opacity-75 mt-0.5">
                  File HD digital & cetak fisik seragam dalam satu pesanan.
                </p>
              </div>
            </div>
          </article>

          {/* Tujuan Invitas */}
          <article className="col-span-12 lg:col-span-6 bloom-panel p-8 space-y-5 flex flex-col justify-between bg-[#DFD1B8]/35 dark:bg-[#210C27]">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-surface)] text-xs font-extrabold text-[#D26230]">
                <Target className="w-4 h-4" />
                <span>Tujuan Invitas</span>
              </div>

              <h2 className="text-2xl lg:text-3xl font-extrabold leading-snug">
                Menghadirkan Pengalaman Berbagi Kabar Baik yang Berkesan
              </h2>

              <p className="text-xs lg:text-sm opacity-85 leading-relaxed">
                Kami percaya undangan adalah kesan pertama yang menyambut tamu
                sebelum acara dimulai. Oleh karena itu, tujuan utama{" "}
                <strong>Invitas</strong> dirumuskan dalam tiga komitmen nyata:
              </p>

              <div className="space-y-3 pt-1">
                <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-[#3D1546] text-[#DFD1B8] flex items-center justify-center shrink-0 mt-0.5">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold">
                      1. Menyatukan Format Digital & Cetak Fisik
                    </h3>
                    <p className="text-xs opacity-80 mt-1 leading-relaxed">
                      Memberikan kebebasan memilih paket{" "}
                      <em>Digital Image</em>, <em>Fisik Cetak</em>, maupun{" "}
                      <em>Bundling Lengkap</em> dengan identitas visual yang
                      konsisten bagi tamu daring maupun tamu kehormatan.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-[#D26230] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold">
                      2. Menghargai Setiap Tamu Melalui Personalisasi
                    </h3>
                    <p className="text-xs opacity-80 mt-1 leading-relaxed">
                      Mempermudah pencantuman nama penerima undangan secara
                      tertata—baik diketik langsung maupun diunggah melalui
                      daftar tamu <code>.TXT</code> dan <code>.CSV</code>.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-[#3D1546] text-[#DFD1B8] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold">
                      3. Proses Pemesanan Transparan & Responsif
                    </h3>
                    <p className="text-xs opacity-80 mt-1 leading-relaxed">
                      Menyediakan pratinjau interaktif sebelum checkout,
                      pembayaran QRIS yang praktis, serta pendampingan langsung
                      oleh tim studio hingga undangan siap dibagikan.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* Kontak Resmi: WhatsApp & Instagram (Tanpa Email) */}
        <section
          id="kontak-resmi"
          className="w-full px-8 lg:px-14 py-10 space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#D26230]">
                Saluran Komunikasi Resmi
              </span>
              <h2 className="text-3xl font-extrabold mt-1">
                Hubungi Kami via WhatsApp & Instagram
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs opacity-80">
              <span className="flex items-center gap-1.5 font-semibold">
                <Clock className="w-4 h-4 text-[#D26230]" />
                Senin – Sabtu, 09.00 – 20.00 WIB
              </span>
              <span className="flex items-center gap-1.5 font-semibold">
                <MapPin className="w-4 h-4 text-[#D26230]" />
                Tangerang & Jakarta
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Kartu WhatsApp */}
            <div className="bloom-panel p-8 flex flex-col justify-between space-y-6 border-2 border-transparent hover:border-[#25D366]/60 transition-all">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#25D366]/15 text-[#179B48] dark:text-[#25D366] flex items-center justify-center">
                  <Phone className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#179B48] dark:text-[#25D366]">
                    Layanan Cepat & Konfirmasi Pesanan
                  </span>
                  <h3 className="text-2xl font-extrabold mt-1">
                    WhatsApp Admin Invitas
                  </h3>
                  <p className="text-xl font-extrabold text-[#D26230] mt-2">
                    +62 858-3915-2149
                  </p>
                </div>
                <p className="text-xs lg:text-sm opacity-80 leading-relaxed">
                  Hubungi admin kami melalui WhatsApp untuk konsultasi pilihan
                  paket cetak/bundling, permintaan penyesuaian teks acara,
                  maupun pengiriman bukti pembayaran QRIS.
                </p>
              </div>

              <a
                href={waConsultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bloom-pill-btn w-full py-3.5 px-6 bg-[#25D366] text-[#111] text-xs font-extrabold flex items-center justify-center gap-2 shadow-md hover:opacity-95"
              >
                <Phone className="w-4 h-4" />
                <span>Chat WhatsApp (+62 858-3915-2149)</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            {/* Kartu Instagram */}
            <div className="bloom-panel p-8 flex flex-col justify-between space-y-6 border-2 border-transparent hover:border-[#D26230]/60 transition-all">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#3D1546] text-[#DFD1B8] flex items-center justify-center">
                  <InstagramIcon className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#D26230]">
                    Portofolio Karya & Inspirasi Desain
                  </span>
                  <h3 className="text-2xl font-extrabold mt-1">
                    Instagram Resmi Studio
                  </h3>
                  <p className="text-xl font-extrabold text-[#D26230] mt-2">
                    {INSTAGRAM_HANDLE}
                  </p>
                </div>
                <p className="text-xs lg:text-sm opacity-80 leading-relaxed">
                  Ikuti Instagram <strong>{INSTAGRAM_HANDLE}</strong> untuk
                  melihat katalog rilisan terbaru, hasil cetak kertas premium,
                  inspirasi palet warna acara, serta informasi promo musiman.
                </p>
              </div>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bloom-pill-btn w-full py-3.5 px-6 bg-[#3D1546] dark:bg-[#D26230] text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-md hover:opacity-95"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>Buka Instagram ({INSTAGRAM_HANDLE})</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />

    </div>
  );
}
