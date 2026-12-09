"use client";

import Link from "next/link";
import { Phone, MapPin } from "lucide-react";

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

export default function Footer() {
  return (
    <footer
      id="kontak"
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] mt-12"
    >
      <div className="w-full px-8 lg:px-14 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4 space-y-3">
          <img
            src="/images/invitas-horizontal.svg"
            alt="Invitas"
            width={160}
            className="block dark:hidden"
          />
          <img
            src="/images/invitas-horizontal-reversed.svg"
            alt="Invitas"
            width={160}
            className="hidden dark:block"
          />
          <p className="text-sm leading-relaxed opacity-75 max-w-sm">
            Merangkai Kala, Mengukir Makna — Studio layanan desain dan cetak
            undangan terkurasi untuk berbagai momen istimewa.
          </p>
          <div className="pt-1">
            <Link
              href="/hubungi-kami"
              className="text-xs font-extrabold text-[#D26230] hover:underline"
            >
              Tentang Sejarah, Tujuan & Kontak Invitas →
            </Link>
          </div>
        </div>

        <div className="md:col-span-2 space-y-2.5 text-sm">
          <h4 className="font-extrabold uppercase tracking-wider text-[#D26230] text-xs">
            Navigasi Halaman
          </h4>
          <ul className="space-y-2 font-semibold">
            <li>
              <Link href="/" className="hover:text-[#D26230] transition-colors">
                Beranda Utama
              </Link>
            </li>
            <li>
              <Link
                href="/explore"
                className="hover:text-[#D26230] transition-colors"
              >
                Explore Template
              </Link>
            </li>
            <li>
              <Link
                href="/paket-layanan"
                className="hover:text-[#D26230] transition-colors"
              >
                Paket Layanan
              </Link>
            </li>
            <li>
              <Link
                href="/hubungi-kami"
                className="hover:text-[#D26230] transition-colors"
              >
                Hubungi Kami
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-2.5 text-sm">
          <h4 className="font-extrabold uppercase tracking-wider text-[#D26230] text-xs">
            Hubungi Kami
          </h4>
          <a
            href="https://wa.me/6285839152149"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 font-semibold hover:text-[#D26230] transition-colors"
          >
            <Phone className="w-4 h-4 text-[#D26230]" />
            <span>WhatsApp Admin: +62 858-3915-2149</span>
          </a>
          <a
            href="https://instagram.com/invitas.studio"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 font-semibold hover:text-[#D26230] transition-colors"
          >
            <InstagramIcon className="w-4 h-4 text-[#D26230]" />
            <span>Instagram: @invitas.studio</span>
          </a>
          <p className="flex items-center gap-2 font-semibold">
            <MapPin className="w-4 h-4 text-[#D26230]" />
            <span>Tangerang & Jakarta, Indonesia</span>
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5 text-sm">
          <h4 className="font-extrabold uppercase tracking-wider text-[#D26230] text-xs">
            Jam Operasional
          </h4>
          <p className="font-semibold">Senin – Sabtu: 09.00 – 20.00 WIB</p>
          <p className="opacity-75 text-xs leading-relaxed">
            Konsultasi desain, verifikasi pembayaran QRIS, dan pengiriman cetak
            setiap hari kerja.
          </p>
        </div>
      </div>

      <div className="w-full px-8 lg:px-14 py-4 border-t border-[var(--border-subtle)] text-xs opacity-75 text-center md:text-left">
        © 2026 Invitas Studio. All rights reserved.
      </div>
    </footer>
  );
}
