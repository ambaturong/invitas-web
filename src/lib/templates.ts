import type { AspectRatioType } from "./types";
import { NEW_TEMPLATES } from "./templatesNew";

/**
 * Template undangan berbasis gambar.
 * - Gambar kartu (public/templates/<key>.jpg) sudah bersih dari teks dan TIDAK pernah diubah pengguna.
 * - Pengguna hanya mengisi kolom teks (fields). Teks digambar di atas kartu sesuai layers.
 * - Koordinat box memakai persen dari lebar/tinggi kartu. Ukuran huruf (size) memakai persen dari lebar kartu.
 */

export type TemplateFontKey =
  | "script"
  | "cinzel"
  | "nunito"
  | "playfair"
  | "playfairItalic"
  | "brush"
  | "sacramento";

export const TEMPLATE_FONTS: Record<TemplateFontKey, string> = {
  script: '"Tpl Great Vibes"',
  cinzel: '"Tpl Cinzel"',
  nunito: '"Tpl Nunito"',
  playfair: '"Tpl Playfair"',
  playfairItalic: '"Tpl Playfair Italic"',
  brush: '"Tpl Caveat Brush"',
  sacramento: '"Tpl Sacramento"',
};

export type FieldType = "text" | "textarea" | "date";

export type Ratio3 = "1:1" | "9:16" | "16:9";
/** Rasio yang aktif. 16:9 dihentikan sementara; hanya 1:1 dan 9:16. */
export const ACTIVE_RATIOS: Ratio3[] = ["9:16", "1:1"];

export interface TemplateField {
  id: string;
  label: string;
  type: FieldType;
  defaultValue: string;
  maxLength: number;
  hint?: string;
}

export type FillStyle = string | [string, string];

export interface TemplateLayer {
  id: string;
  /** Isi teks. Pakai {idKolom} atau token tanggal: {hari} {tgl} {tglPad} {bulan} {BULAN} {tahun} */
  text: string;
  /** x0, y0, x1, y1 dalam persen dari kartu */
  box: [number, number, number, number];
  font: TemplateFontKey;
  /** persen dari lebar kartu */
  size: number;
  weight?: number;
  color: FillStyle;
  align?: "left" | "center" | "right";
  lineHeight?: number;
  upper?: boolean;
  /** huruf rapat/renggang dalam em */
  spacing?: number;
  /** false = tidak dilipat otomatis, hanya baris yang diketik */
  wrap?: boolean;
  /** hanya digambar bila kolom ini terisi */
  guest?: boolean;
}

export type PieceMode = "plain" | "multiply" | "key-light" | "key-dark";

/** Potongan gambar kartu yang dipasang ulang di kanvas rasio tertentu. Semua angka dalam piksel kanvas HD. */
export interface ScenePiece {
  /** x0, y0, x1, y1 dalam persen dari kartu */
  src: [number, number, number, number];
  /** x0, y0, x1, y1 piksel di kanvas HD (rasio harus sama dengan potongan agar tidak gepeng) */
  dst: [number, number, number, number];
  mode?: PieceMode;
  /** key-light: [batas bawah, batas atas] luminans untuk membuat latar transparan */
  key?: [number, number];
  /** kabur tepi (piksel HD): [kiri, atas, kanan, bawah] */
  feather?: [number, number, number, number];
  flipX?: boolean;
  /** multiply: warna kertas kartu yang dianggap putih */
  paper?: [number, number, number];
}

export interface SceneShape {
  type: "rect" | "line" | "cloud" | "glow";
  /** rect: x0,y0,x1,y1 · line: x0,y0,x1,y1 */
  box: [number, number, number, number];
  color: string;
  width: number;
  /** rect: isi penuh, bukan garis tepi */
  fill?: boolean;
}

export interface SceneLayer extends Partial<Omit<TemplateLayer, "id" | "box">> {
  id: string;
  /** x0, y0, x1, y1 piksel di kanvas HD */
  box: [number, number, number, number];
  /** pengali ukuran huruf terhadap ukuran di kartu (piksel kartu asli) */
  k?: number;
}

export type SceneBg =
  | string
  | { radial: [string, string] }
  | { linear: Array<[number, string]> };

export interface Scene {
  bg: SceneBg;
  shapes?: SceneShape[];
  pieces: ScenePiece[];
  layers: SceneLayer[];
}

export interface InvitationTemplate {
  key: string;
  /** lebar kartu asli (piksel) */
  cardWidth: number;
  title: string;
  /** gambar HD (untuk unduhan) */
  image: string;
  /** gambar ringan (untuk pratinjau) */
  imageSd: string;
  /** lebar / tinggi kartu */
  cardRatio: number;
  /** rasio asli desain (kartu dipasang apa adanya) */
  nativeRatio: Ratio3;
  /** semua rasio yang tersedia: asli + hasil modifikasi */
  ratios: Ratio3[];
  fields: TemplateField[];
  layers: TemplateLayer[];
  /** ringkasan untuk daftar pesanan */
  summary: (v: Record<string, string>) => {
    eventTitle: string;
    hostNames: string;
    eventDate: string;
    eventLocation: string;
  };
}

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function parseDateParts(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(y, mo - 1, d);
  if (Number.isNaN(dt.getTime()) || dt.getMonth() !== mo - 1) return null;
  return {
    hari: HARI[dt.getDay()],
    tgl: String(d),
    tglPad: String(d).padStart(2, "0"),
    bulan: BULAN[mo - 1],
    BULAN: BULAN[mo - 1].toUpperCase(),
    tahun: String(y),
  };
}

export function resolveLayerText(
  layer: TemplateLayer,
  values: Record<string, string>
): string {
  const parts = parseDateParts(values.tanggal || "");
  return layer.text
    .replace(/\{(\w+)\}/g, (_, key: string) => {
      if (parts && key in parts) return parts[key as keyof typeof parts];
      if (key in values) return values[key] ?? "";
      return "";
    })
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

export function defaultValues(t: InvitationTemplate): Record<string, string> {
  const o: Record<string, string> = {};
  for (const f of t.fields) o[f.id] = f.defaultValue;
  return o;
}

export function sanitizeValues(
  t: InvitationTemplate,
  raw: Record<string, unknown> | undefined | null
): Record<string, string> {
  const base = defaultValues(t);
  if (!raw) return base;
  for (const f of t.fields) {
    const v = raw[f.id];
    if (typeof v === "string") base[f.id] = v.slice(0, f.maxLength);
  }
  return base;
}

export function formatLongDate(iso: string): string {
  const p = parseDateParts(iso);
  return p ? `${p.hari}, ${p.tgl} ${p.bulan} ${p.tahun}` : "";
}

const GOLD: FillStyle = ["#f1dfa8", "#c9a35a"];

/* ---------------------------------------------------------------- Pernikahan */
const pernikahan: InvitationTemplate = {
  key: "pernikahan",
  cardWidth: 2160,
  title: "Undangan Pernikahan",
  image: "/templates/pernikahan.jpg",
  imageSd: "/templates/pernikahan-sd.jpg",
  cardRatio: 2160 / 3043,
  nativeRatio: "9:16",
  ratios: ACTIVE_RATIOS,
  fields: [
    { id: "judulAtas", label: "Judul kecil", type: "text", defaultValue: "Undangan pernikahan", maxLength: 40 },
    { id: "nama1", label: "Nama mempelai pertama", type: "text", defaultValue: "Dani Martinez", maxLength: 32 },
    { id: "nama2", label: "Nama mempelai kedua", type: "text", defaultValue: "Margarita Perez", maxLength: 32 },
    {
      id: "kalimat",
      label: "Kalimat undangan",
      type: "textarea",
      defaultValue:
        "Kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami pada:",
      maxLength: 140,
    },
    { id: "tanggal", label: "Tanggal acara", type: "date", defaultValue: "2026-02-28", maxLength: 10 },
    { id: "waktu", label: "Waktu", type: "text", defaultValue: "10.00 - 16.00 WIB", maxLength: 28 },
    { id: "venue", label: "Nama tempat", type: "text", defaultValue: "Gedung Larana", maxLength: 30 },
    {
      id: "alamat",
      label: "Alamat",
      type: "textarea",
      defaultValue: "123 Anywhere St., Any City, ST 12345",
      maxLength: 90,
    },
  ],
  layers: [
    { id: "judulAtas", text: "{judulAtas}", box: [46.5, 10.2, 88, 14.4], font: "cinzel", size: 2.5, weight: 600, color: "#3a3a3a", upper: true, spacing: 0.06, wrap: false },
    { id: "nama1", text: "{nama1}", box: [46, 21, 90, 28.8], font: "script", size: 7.6, color: "#555555", wrap: false },
    { id: "dan", text: "&", box: [58, 29.4, 78, 33.6], font: "script", size: 6.2, color: "#555555", wrap: false },
    { id: "nama2", text: "{nama2}", box: [46, 34, 90, 41.6], font: "script", size: 7.6, color: "#555555", wrap: false },
    { id: "kalimat", text: "{kalimat}", box: [45, 49.6, 90, 63.2], font: "nunito", size: 1.9, weight: 500, color: "#4a4a4a", upper: true, spacing: 0.1, lineHeight: 1.75 },
    { id: "hari", text: "{hari},", box: [48, 65.6, 87, 68.9], font: "cinzel", size: 3.2, weight: 700, color: "#3d3d3d", wrap: false },
    { id: "tgl", text: "{tgl} {bulan} {tahun}", box: [45, 69.1, 89, 72.4], font: "cinzel", size: 3.2, weight: 700, color: "#3d3d3d", wrap: false },
    { id: "waktu", text: "{waktu}", box: [48, 73, 87, 75.8], font: "cinzel", size: 2.3, weight: 500, color: "#444444", wrap: false },
    { id: "venue", text: "{venue}", box: [53.8, 78.6, 87, 81.8], font: "cinzel", size: 2.6, weight: 600, color: "#3d3d3d", align: "left", upper: true, wrap: false },
    { id: "alamat", text: "{alamat}", box: [44, 82.4, 87, 88], font: "nunito", size: 1.9, weight: 500, color: "#4a4a4a", upper: true, spacing: 0.08, lineHeight: 1.6 },
    { id: "tamu", text: "Kepada Yth.\n{__tamu}", box: [46, 89, 88, 95.2], font: "nunito", size: 1.9, weight: 600, color: "#3d3d3d", spacing: 0.04, lineHeight: 1.5, guest: true },
  ],
  summary: (v) => ({
    eventTitle: v.judulAtas,
    hostNames: `${v.nama1} & ${v.nama2}`,
    eventDate: `${formatLongDate(v.tanggal)} • ${v.waktu}`,
    eventLocation: `${v.venue}, ${v.alamat}`.replace(/\n/g, " "),
  }),
};

/* ----------------------------------------------------------- Pesta Ulang Tahun */
const ulangTahun: InvitationTemplate = {
  key: "ulang-tahun",
  cardWidth: 2160,
  title: "Pesta Ulang Tahun",
  image: "/templates/ulang-tahun.jpg",
  imageSd: "/templates/ulang-tahun-sd.jpg",
  cardRatio: 2160 / 3053,
  nativeRatio: "9:16",
  ratios: ACTIVE_RATIOS,
  fields: [
    { id: "atas", label: "Teks atas", type: "text", defaultValue: "Undangan", maxLength: 24 },
    { id: "judul", label: "Judul (maks. 2 baris)", type: "textarea", defaultValue: "Pesta\nUlang Tahun", maxLength: 34 },
    {
      id: "pembuka",
      label: "Kalimat pembuka",
      type: "textarea",
      defaultValue: "Anda diundang dengan hormat ke acara makan malam merayakan ulang tahun",
      maxLength: 110,
    },
    { id: "nama", label: "Nama yang berulang tahun", type: "text", defaultValue: "Adeline Palmerston", maxLength: 30 },
    { id: "tanggal", label: "Tanggal acara", type: "date", defaultValue: "2026-08-23", maxLength: 10 },
    { id: "alamat", label: "Lokasi", type: "text", defaultValue: "123 Anywhere St., Any City, ST 12345", maxLength: 56 },
    {
      id: "penutup",
      label: "Kalimat penutup",
      type: "textarea",
      defaultValue: "Kami menantikan untuk merayakan malam istimewa ini bersama Anda.",
      maxLength: 100,
    },
    { id: "rsvp", label: "Konfirmasi kehadiran", type: "text", defaultValue: "Konfirmasi kehadiran: +123-456-7890", maxLength: 48 },
  ],
  layers: [
    { id: "atas", text: "{atas}", box: [30, 10, 70, 14], font: "cinzel", size: 5.2, weight: 400, color: "#d9c28a", upper: true, spacing: 0.05, wrap: false },
    { id: "judul", text: "{judul}", box: [5.5, 16.8, 97, 41.2], font: "script", size: 14, color: GOLD, lineHeight: 1.0, wrap: false },
    { id: "pembuka", text: "{pembuka}", box: [12.5, 42.8, 88, 49.6], font: "playfair", size: 2.9, weight: 400, color: "#cdbb93", lineHeight: 1.45 },
    { id: "nama", text: "{nama}", box: [19, 52.8, 81, 58], font: "cinzel", size: 4.4, weight: 500, color: "#d6c18d", upper: true, spacing: 0.02, wrap: false },
    { id: "bulan", text: "{BULAN}", box: [38, 60, 62, 64], font: "cinzel", size: 3.6, weight: 400, color: "#d6c18d", spacing: 0.03, wrap: false },
    { id: "hari", text: "{hari}", box: [23, 65, 42, 71.6], font: "cinzel", size: 3.1, weight: 400, color: "#d6c18d", upper: true, wrap: false },
    { id: "tgl", text: "{tglPad}", box: [44.3, 65.8, 57.2, 71], font: "playfair", size: 7.4, weight: 400, color: "#e8d6a4", wrap: false },
    { id: "tahun", text: "{tahun}", box: [59.5, 65, 74, 71.6], font: "cinzel", size: 3.4, weight: 400, color: "#d6c18d", spacing: 0.08, wrap: false },
    { id: "alamat", text: "{alamat}", box: [15, 71.8, 85, 75.9], font: "playfair", size: 3.2, weight: 400, color: "#d0bd92", wrap: false },
    { id: "penutup", text: "{penutup}", box: [19, 79.4, 81, 86.4], font: "playfair", size: 3.2, weight: 400, color: "#d8c79a", lineHeight: 1.4 },
    { id: "rsvp", text: "{rsvp}", box: [24, 87.6, 76, 90.8], font: "playfair", size: 2.3, weight: 400, color: "#b9a981", wrap: false },
    { id: "tamu", text: "Kepada Yth. {__tamu}", box: [20, 92.4, 80, 96.4], font: "playfair", size: 2.8, weight: 400, color: "#d6c18d", wrap: false, guest: true },
  ],
  summary: (v) => ({
    eventTitle: v.judul.replace(/\n/g, " "),
    hostNames: v.nama,
    eventDate: formatLongDate(v.tanggal),
    eventLocation: v.alamat,
  }),
};

/* ------------------------------------------------------------ Tasyakuran Khitan */
const khitan: InvitationTemplate = {
  key: "khitan",
  cardWidth: 2160,
  title: "Tasyakuran Khitan",
  image: "/templates/khitan.jpg",
  imageSd: "/templates/khitan-sd.jpg",
  cardRatio: 2160 / 3054,
  nativeRatio: "9:16",
  ratios: ACTIVE_RATIOS,
  fields: [
    { id: "judul", label: "Judul", type: "text", defaultValue: "Tasyakuran", maxLength: 20 },
    { id: "subjudul", label: "Sub judul", type: "text", defaultValue: "Khitan", maxLength: 16 },
    {
      id: "kalimat",
      label: "Kalimat undangan",
      type: "textarea",
      defaultValue:
        "Dengan penuh rasa syukur ke hadirat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dalam acara syukuran khitan putra kami tercinta:",
      maxLength: 190,
    },
    { id: "tanggal", label: "Tanggal acara", type: "date", defaultValue: "2030-07-10", maxLength: 10 },
    { id: "jam", label: "Jam mulai", type: "text", defaultValue: "19.00", maxLength: 8 },
    { id: "selesai", label: "Keterangan selesai", type: "text", defaultValue: "s/d selesai", maxLength: 16 },
    { id: "nama", label: "Nama anak", type: "text", defaultValue: "Benjamin Shah", maxLength: 24 },
    { id: "alamat", label: "Alamat", type: "text", defaultValue: "123 Anywhere St., Any City, ST 12345", maxLength: 52 },
    {
      id: "keluarga",
      label: "Keluarga yang berbahagia",
      type: "text",
      defaultValue: "Kami yang Berbahagia : Kel. Bapak Ndemi & Ibu Cahaya",
      maxLength: 70,
    },
  ],
  layers: [
    { id: "judul", text: "{judul}", box: [18, 20.4, 82, 26.4], font: "cinzel", size: 8.2, weight: 600, color: GOLD, upper: true, spacing: 0.02, wrap: false },
    { id: "subjudul", text: "{subjudul}", box: [32.5, 26, 67, 33.4], font: "playfairItalic", size: 8.6, weight: 700, color: GOLD, wrap: false },
    { id: "kalimat", text: "{kalimat}", box: [13, 35, 87, 42.6], font: "nunito", size: 2.4, weight: 500, color: "#f3f1e8", lineHeight: 1.5 },
    { id: "bulan", text: "{BULAN}", box: [10.5, 51.8, 22.5, 54.9], font: "nunito", size: 2.7, weight: 600, color: "#f3f1e8", spacing: 0.04, wrap: false },
    { id: "tgl", text: "{tgl}", box: [10.5, 54.9, 22.5, 61.2], font: "nunito", size: 9.2, weight: 800, color: "#ffffff", wrap: false },
    { id: "tahun", text: "{tahun}", box: [10.5, 61.3, 22.5, 64.2], font: "nunito", size: 2.9, weight: 600, color: "#e9e6d8", wrap: false },
    { id: "pukul", text: "Pukul", box: [76, 51.8, 90, 55], font: "nunito", size: 3, weight: 600, color: "#f3f1e8", wrap: false },
    { id: "jam", text: "{jam}", box: [76, 55, 90, 58.4], font: "nunito", size: 5, weight: 800, color: "#ffffff", wrap: false },
    { id: "wib", text: "WIB", box: [76, 58.4, 90, 61.8], font: "nunito", size: 4.8, weight: 800, color: "#ffffff", wrap: false },
    { id: "selesai", text: "{selesai}", box: [76, 61.8, 90, 64.4], font: "nunito", size: 2.1, weight: 500, color: "#e9e6d8", wrap: false },
    { id: "nama", text: "{nama}", box: [34, 77.7, 62.4, 82.4], font: "playfairItalic", size: 4.2, weight: 700, color: GOLD, wrap: false },
    { id: "alamat", text: "{alamat}", box: [27.6, 85.6, 75.5, 88.7], font: "nunito", size: 2.4, weight: 500, color: "#f6efd8", wrap: false },
    { id: "keluarga", text: "{keluarga}", box: [16.5, 89.1, 83.5, 92.2], font: "playfairItalic", size: 2.3, weight: 500, color: "#e6cf8f", wrap: false },
  ],
  summary: (v) => ({
    eventTitle: `${v.judul} ${v.subjudul}`.trim(),
    hostNames: v.nama,
    eventDate: `${formatLongDate(v.tanggal)} • Pukul ${v.jam} WIB ${v.selesai}`.trim(),
    eventLocation: v.alamat,
  }),
};

/* -------------------------------------------------------------- Syukuran 7 Bulan */
const tujuhBulan: InvitationTemplate = {
  key: "syukuran-7-bulan",
  cardWidth: 3098,
  title: "Syukuran 7 Bulan Kehamilan",
  image: "/templates/syukuran-7-bulan.jpg",
  imageSd: "/templates/syukuran-7-bulan-sd.jpg",
  cardRatio: 3098 / 2148,
  nativeRatio: "1:1",
  ratios: ACTIVE_RATIOS,
  fields: [
    { id: "judulKecil", label: "Judul kecil", type: "text", defaultValue: "Syukuran", maxLength: 20 },
    { id: "judulUtama", label: "Judul utama", type: "text", defaultValue: "7 Bulan Kehamilan", maxLength: 26 },
    {
      id: "kalimat",
      label: "Kalimat undangan",
      type: "textarea",
      defaultValue:
        "Puji syukur kehadirat Allah SWT. Dengan hormat kami ingin mengundang anda ke acara 7 bulan kehamilan. Semoga menjadi anak yang sholeh.",
      maxLength: 170,
    },
    { id: "tanggal", label: "Tanggal acara", type: "date", defaultValue: "2026-06-02", maxLength: 10 },
    { id: "waktu", label: "Waktu", type: "text", defaultValue: "Pukul 10 siang", maxLength: 28 },
    { id: "salam", label: "Kalimat sebelum nama", type: "text", defaultValue: "Yang Berbahagia,", maxLength: 28 },
    { id: "nama", label: "Nama", type: "text", defaultValue: "Olivia & Aaron", maxLength: 28 },
  ],
  layers: [
    { id: "judulKecil", text: "{judulKecil}", box: [37, 20.5, 63, 28.6], font: "sacramento", size: 8.4, color: "#3b3b3b", wrap: false },
    { id: "judulUtama", text: "{judulUtama}", box: [18, 29, 82, 40.8], font: "brush", size: 9, color: "#6b7d7b", wrap: false },
    { id: "kalimat", text: "{kalimat}", box: [32.5, 46.8, 67.5, 55.6], font: "nunito", size: 1.45, weight: 500, color: "#5a5a5a", lineHeight: 1.6 },
    { id: "tanggal", text: "{hari}, {tglPad} {bulan} {tahun}", box: [36, 61, 63, 66.6], font: "brush", size: 3, color: "#6b6f72", wrap: false },
    { id: "waktu", text: "{waktu}", box: [36, 67.4, 63, 72.2], font: "brush", size: 3, color: "#6b6f72", wrap: false },
    { id: "salam", text: "{salam}", box: [40, 77.6, 60, 81.4], font: "nunito", size: 1.5, weight: 500, color: "#5a5a5a", wrap: false },
    { id: "nama", text: "{nama}", box: [36, 82, 64, 88.8], font: "script", size: 4.6, color: "#7b8685", wrap: false },
    { id: "tamu", text: "Kepada Yth. {__tamu}", box: [34, 89.6, 66, 94], font: "nunito", size: 1.5, weight: 600, color: "#5a5a5a", wrap: false, guest: true },
  ],
  summary: (v) => ({
    eventTitle: `${v.judulKecil} ${v.judulUtama}`.trim(),
    hostNames: v.nama,
    eventDate: `${formatLongDate(v.tanggal)} • ${v.waktu}`,
    eventLocation: "-",
  }),
};

export const TEMPLATES: Record<string, InvitationTemplate> = {
  [pernikahan.key]: pernikahan,
  [ulangTahun.key]: ulangTahun,
  [khitan.key]: khitan,
  [tujuhBulan.key]: tujuhBulan,
  ...Object.fromEntries(NEW_TEMPLATES.map((t) => [t.key, t])),
};

/** Produk memakai template bila live_preview_theme berformat "tpl:<key>". */
export function templateForTheme(theme?: string | null): InvitationTemplate | null {
  if (!theme || !theme.startsWith("tpl:")) return null;
  return TEMPLATES[theme.slice(4)] ?? null;
}

export const RATIO_SIZES: Record<Exclude<AspectRatioType, "all">, [number, number]> = {
  "1:1": [2160, 2160],
  "9:16": [2160, 3840],
  "16:9": [3840, 2160],
};
