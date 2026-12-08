"use client";

import Link from "next/link";
import {
  Layers,
  Printer,
  Package,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Sparkles,
  FileSpreadsheet,
  Clock,
  ShieldCheck,
  Palette,
} from "lucide-react";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  SITE_SETTING_DEFAULTS,
  SiteSettings,
  fetchSiteSettings,
  formatRupiahPlain,
} from "@/lib/siteSettings";

const buildPackages = (s: SiteSettings) => [
  {
    id: "digital",
    badge: "PAKET 1 • INSTAN & PRAKTIS",
    title: "Paket 1: Digital Image",
    subtitle: "Siap Sebar Tanpa Batas & Bebas Ongkos Kirim",
    priceLabel: `Mulai ${formatRupiahPlain(s.paket_digital_mulai)}`,
    priceNote: "Sekali bayar per desain acara",
    featured: false,
    icon: Layers,
    description:
      "Solusi cepat untuk menyebarkan undangan secara digital melalui WhatsApp Blast, Instagram Story, Telegram, maupun ditampilkan pada layar LED di lokasi acara.",
    highlights: [
      "File gambar Ultra-HD (PNG/JPG 300 DPI) tajam dan tidak pecah saat dikirim",
      "Mendukung 2 proporsi kanvas: 1:1 (Feed) dan 9:16 (Story)",
      "Otomatisasi nama tamu undangan personal dari unggahan file .TXT atau .CSV",
      "Tanpa ongkos kirim dan langsung siap diunduh setelah pembayaran terverifikasi",
      "Gratis 2x revisi minor teks, tanggal, atau lokasi sebelum file final dirilis",
    ],
    specs: [
      { label: "Estimasi Selesai", value: "Hari yang sama (1–6 jam kerja)" },
      { label: "Minimal Order", value: "1 Paket Desain" },
      { label: "Format Output", value: "PNG & JPG High-Res (1:1, 9:16)" },
    ],
    ctaLabel: "Pilih Desain untuk Paket Digital",
  },
  {
    id: "physical",
    badge: "PAKET 2 • CETAK PREMIUM",
    title: "Paket 2: Fisik Cetak",
    subtitle: "Berkesan & Bertekstur untuk Tamu Kehormatan",
    priceLabel: `Mulai ${formatRupiahPlain(s.paket_fisik_per_pcs)} / pcs`,
    priceNote: "Minimal pemesanan 50 pcs",
    featured: false,
    icon: Printer,
    description:
      "Undangan cetak fisik berbahan kertas tebal bertekstur mewah untuk orang tua, keluarga besar, tokoh masyarakat, kolega kantor, serta tamu VIP.",
    highlights: [
      "Pilihan kertas Art Carton 260/310 gsm atau Fancy Paper (Linen / Jasmine) premium",
      "Sudah termasuk Amplop Eksklusif yang serasi dengan warna dan tema desain",
      `Label nama penerima tercetak rapi per kartu dari file .CSV / .TXT (${formatRupiahPlain(s.label_nama_min_per_pcs)}–${formatRupiahPlain(s.label_nama_max_per_pcs)}/pcs)`,
      "Finishing potong presisi, garis lipat halus (creasing), dan plastik pelindung",
      "Pengemasan aman berlapis bubble wrap & kardus tebal ke seluruh Indonesia",
    ],
    specs: [
      { label: "Estimasi Produksi", value: "2–4 hari kerja setelah ACC desain" },
      { label: "Minimal Order", value: "50 pcs kartu cetak" },
      { label: "Material Kertas", value: "Art Carton 310gsm / Fancy Paper + Amplop" },
    ],
    ctaLabel: "Pilih Desain untuk Paket Cetak",
  },
  {
    id: "bundle",
    badge: "PAKET 3 • TERFAVORIT & PALING HEMAT",
    title: "Paket 3: Bundling Lengkap",
    subtitle: "Kombinasi Digital Image + Fisik Cetak Satu Pintu",
    priceLabel: `Mulai ${formatRupiahPlain(s.paket_bundling_per_pcs)} / pcs`,
    priceNote: "Sudah termasuk seluruh file digital multi-rasio!",
    featured: true,
    icon: Package,
    description:
      "Pilihan paling praktis untuk pernikahan, seminar akbar, maupun acara keluarga: cukup isi data acara satu kali untuk mendapatkan undangan digital sekaligus cetak fisik yang 100% seragam.",
    highlights: [
      "Seluruh fasilitas Paket 1 (Digital Image HD rasio 1:1 dan 9:16)",
      "Seluruh fasilitas Paket 2 (Kartu Cetak Fisik Premium + Amplop Eksklusif)",
      "Identitas visual, tipografi, dan palet warna seragam antara versi digital & cetak",
      "Pemisahan otomatis daftar tamu digital vs daftar cetak label nama fisik via .CSV/.TXT",
      "Prioritas antrean produksi studio + gratis 3x revisi detail acara sebelum cetak",
    ],
    specs: [
      { label: "Estimasi Produksi", value: "File digital hari ke-1, cetak 2–4 hari kerja" },
      { label: "Minimal Order", value: "50 pcs (Gratis Paket Digital Lengkap)" },
      { label: "Keunggulan Utama", value: "Hemat hingga 30% dibanding pesan terpisah" },
    ],
    ctaLabel: "Pilih Desain untuk Paket Bundling",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "File Digital Ultra-HD (Rasio 1:1, 9:16)",
    digital: "Termasuk",
    physical: "Opsional Tambahan",
    bundle: "Termasuk Lengkap",
  },
  {
    feature: "Otomatisasi Nama Tamu via File .CSV / .TXT",
    digital: "Termasuk (Digital)",
    physical: "Termasuk (Label Cetak)",
    bundle: "Termasuk Keduanya",
  },
  {
    feature: "Kartu Cetak Art Carton / Fancy Paper Premium",
    digital: "—",
    physical: "Termasuk",
    bundle: "Termasuk",
  },
  {
    feature: "Amplop Eksklusif & Plastik Pelindung Kartu",
    digital: "—",
    physical: "Termasuk",
    bundle: "Termasuk",
  },
  {
    feature: "Keseragaman Desain Digital & Fisik",
    digital: "—",
    physical: "—",
    bundle: "100% Seragam",
  },
  {
    feature: "Kuota Revisi Teks & Detail Acara",
    digital: "2x Revisi Gratis",
    physical: "2x Revisi Pra-Cetak",
    bundle: "3x Revisi Prioritas",
  },
  {
    feature: "Estimasi Waktu Pengerjaan",
    digital: "1–6 Jam Kerja",
    physical: "2–4 Hari Kerja",
    bundle: "Digital Hari ke-1, Cetak 2–4 Hari",
  },
];

export default function PaketLayananPage() {
  const [settings, setSettings] = useState<SiteSettings>({
    ...SITE_SETTING_DEFAULTS,
  });

  useEffect(() => {
    let active = true;
    fetchSiteSettings().then((s) => {
      if (active) setSettings(s);
    });
    return () => {
      active = false;
    };
  }, []);

  const PACKAGES = buildPackages(settings);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 w-full px-8 lg:px-14 py-10 space-y-14">
        {/* Hero Header Paket Layanan */}
        <section className="rounded-[28px] bg-[#DFD1B8]/65 dark:bg-[#2B1032] border border-[var(--border-subtle)] px-10 lg:px-14 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold opacity-75">
              <Link href="/" className="hover:text-[#D26230]">
                Beranda
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#D26230]">Paket Layanan</span>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-extrabold text-[#D26230]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>FLEKSIBILITAS PRODUKSI & SPESIFIKASI LENGKAP</span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.14]">
              3 Pilihan <span className="text-[#D26230]">Paket Layanan</span>{" "}
              Sesuai Kebutuhan Acaramu
            </h1>

            <p className="text-base opacity-80 max-w-3xl leading-relaxed">
              Mulai dari penyebaran undangan digital instan hingga kartu cetak
              fisik bertekstur premium dengan amplop eksklusif. Seluruh paket
              mendukung kustomisasi teks langsung serta otomatisasi daftar nama
              tamu massal.
            </p>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
              <FileSpreadsheet className="w-5 h-5 text-[#D26230]" />
              <p className="text-sm font-extrabold">Import .CSV / .TXT</p>
              <p className="text-xs opacity-75">
                Otomatis pasang ratusan nama tamu tanpa ketik ulang.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
              <Palette className="w-5 h-5 text-[#D26230]" />
              <p className="text-sm font-extrabold">Multi-Rasio HD</p>
              <p className="text-xs opacity-75">
                Proporsi presisi untuk 1:1 dan 9:16 Story.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
              <Clock className="w-5 h-5 text-[#D26230]" />
              <p className="text-sm font-extrabold">Produksi Cepat</p>
              <p className="text-xs opacity-75">
                Digital selesai di hari yang sama, cetak 2–4 hari kerja.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
              <ShieldCheck className="w-5 h-5 text-[#D26230]" />
              <p className="text-sm font-extrabold">Garansi Kualitas</p>
              <p className="text-xs opacity-75">
                Pratinjau & ACC desain sebelum proses cetak dimulai.
              </p>
            </div>
          </div>
        </section>

        {/* 3 Kartu Paket Layanan Detail */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {PACKAGES.map((pkg) => {
            const IconComponent = pkg.icon;
            return (
              <article
                key={pkg.id}
                className={`bloom-panel p-8 lg:p-9 flex flex-col justify-between relative ${
                  pkg.featured
                    ? "bg-[#DFD1B8]/40 dark:bg-[#2B1032] border-2 border-[#D26230] shadow-xl"
                    : ""
                }`}
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-13 h-13 rounded-2xl flex items-center justify-center ${
                        pkg.featured
                          ? "bg-[#D26230] text-white"
                          : "bg-[#DFD1B8] text-[#3D1546]"
                      }`}
                    >
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <span
                      className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
                        pkg.featured
                          ? "bg-[#3D1546] text-[#DFD1B8]"
                          : "bg-[var(--bg-pill)]"
                      }`}
                    >
                      {pkg.badge}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-2xl font-extrabold">{pkg.title}</h2>
                    <p className="text-sm font-bold text-[#D26230] mt-1">
                      {pkg.subtitle}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    <p className="text-2xl font-extrabold">{pkg.priceLabel}</p>
                    <p className="text-xs opacity-75 mt-0.5">{pkg.priceNote}</p>
                  </div>

                  <p className="text-sm leading-relaxed opacity-85">
                    {pkg.description}
                  </p>

                  <div className="space-y-3 pt-1">
                    <p className="text-xs font-extrabold uppercase tracking-wider opacity-70">
                      Fasilitas & Spesifikasi Paket:
                    </p>
                    <ul className="space-y-2.5 text-sm font-semibold">
                      {pkg.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#D26230] shrink-0 mt-1" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
                    {pkg.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex items-center justify-between text-xs gap-2"
                      >
                        <span className="opacity-70 font-semibold">
                          {spec.label}
                        </span>
                        <span className="font-extrabold text-right">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-8">
                  <Link
                    href="/explore"
                    className={`bloom-pill-btn w-full py-4 text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm hover:opacity-95 ${
                      pkg.featured
                        ? "bg-[#D26230] text-white"
                        : "bg-[#3D1546] dark:bg-[#D26230] text-white"
                    }`}
                  >
                    <span>{pkg.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>

        {/* Tabel Perbandingan Teknis Antar Paket */}
        <section className="bloom-panel overflow-hidden">
          <div className="p-8 border-b border-[var(--border-subtle)]">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#D26230]">
              Matriks Perbandingan
            </span>
            <h2 className="text-2xl lg:text-3xl font-extrabold mt-1">
              Perbandingan Detail Fitur Antar Paket
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-pill)] text-sm font-extrabold">
                  <th className="py-4 px-8">Fitur & Spesifikasi</th>
                  <th className="py-4 px-6">Paket 1: Digital Image</th>
                  <th className="py-4 px-6">Paket 2: Fisik Cetak</th>
                  <th className="py-4 px-6 text-[#D26230]">
                    Paket 3: Bundling
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.feature}
                    className="hover:bg-[var(--bg-pill)]/40 transition-colors"
                  >
                    <td className="py-4 px-8 font-bold">{row.feature}</td>
                    <td className="py-4 px-6 opacity-85">{row.digital}</td>
                    <td className="py-4 px-6 opacity-85">{row.physical}</td>
                    <td className="py-4 px-6 font-extrabold text-[#D26230]">
                      {row.bundle}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Alur Pemesanan 4 Langkah */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#D26230]">
              Cara Kerja Studio
            </span>
            <h2 className="text-2xl lg:text-3xl font-extrabold mt-1">
              4 Langkah Mudah Pemesanan Undangan
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Pilih Template Desain",
                desc: "Buka halaman Explore dan pilih tema undangan yang paling sesuai dengan konsep acaramu.",
              },
              {
                step: "02",
                title: "Tentukan Paket & Rasio",
                desc: "Pilih Paket Digital, Fisik Cetak, atau Bundling serta uji tampilan rasio 1:1 atau 9:16.",
              },
              {
                step: "03",
                title: "Isi Teks & Daftar Tamu",
                desc: "Masukkan detail acara dan unggah daftar nama tamu lewat file .CSV / .TXT secara massal.",
              },
              {
                step: "04",
                title: "Checkout & Produksi",
                desc: "Selesaikan pembayaran dan pantau progres pengerjaan langsung dari Dashboard Pembeli.",
              },
            ].map((item) => (
              <div key={item.step} className="bloom-panel p-7 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-[#D26230] text-white text-xs font-extrabold">
                  Langkah {item.step}
                </span>
                <h3 className="text-lg font-extrabold">{item.title}</h3>
                <p className="text-sm opacity-80 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
