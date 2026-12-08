import type {
  Ratio3,
  FillStyle,
  InvitationTemplate,
  TemplateField,
  TemplateFontKey,
  TemplateLayer,
} from "./templates";

// Salinan lokal agar tidak ada impor sirkular dengan templates.ts
const HARI_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli",
  "Agustus", "September", "Oktober", "November", "Desember",
];
function formatLongDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return "";
  const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return `${HARI_ID[dt.getDay()]}, ${Number(m[3])} ${BULAN_ID[Number(m[2]) - 1]} ${m[1]}`;
}

/**
 * Template tambahan (10 desain). Gambar kartu di public/templates/<key>.jpg sudah bersih dari teks.
 * Definisi teks ditulis dalam piksel kartu asli (cardW x cardH) lalu dikonversi ke persen.
 * Susunan untuk tiap rasio (1:1, 9:16) ada di templateScenesNew.ts.
 */

type R = [number, number, number, number];

interface Spec {
  key: string;
  title: string;
  /** lebar kartu (px), tinggi kartu (px) */
  w: number;
  h: number;
  fields: TemplateField[];
  /** teks yang digambar di atas kartu (koordinat piksel kartu) */
  texts: Array<{
    id: string;
    text: string;
    box: R;
    font: TemplateFontKey;
    weight?: number;
    color: FillStyle;
    align?: "left" | "center" | "right";
    upper?: boolean;
    spacing?: number;
    lines?: number;
    lh?: number;
  }>;
  summary: InvitationTemplate["summary"];
}

const f = (
  id: string,
  label: string,
  defaultValue: string,
  maxLength: number,
  type: TemplateField["type"] = "text"
): TemplateField => ({ id, label, type, defaultValue, maxLength });

function build(s: Spec): InvitationTemplate {
  const cardRatio = s.w / s.h;
  // rasio asli = rasio standar terdekat dengan kartu
  const ratioValue: Record<"1:1" | "9:16", number> = { "1:1": 1, "9:16": 9 / 16 };
  const nativeRatio: Ratio3 = Math.abs(ratioValue["9:16"] - cardRatio) < Math.abs(ratioValue["1:1"] - cardRatio) ? "9:16" : "1:1";
  const layers: TemplateLayer[] = s.texts.map((t) => {
    const [x0, y0, x1, y1] = t.box;
    const lines = t.lines ?? 1;
    const lh = t.lh ?? 1.2;
    // ukuran dasar: sekitar 80% tinggi kotak per baris; drawLayer akan memperkecil bila tidak muat
    const size = ((((y1 - y0) / lines) * 0.8) / s.w) * 100;
    return {
      id: t.id,
      text: t.text,
      box: [(x0 / s.w) * 100, (y0 / s.h) * 100, (x1 / s.w) * 100, (y1 / s.h) * 100],
      font: t.font,
      size,
      weight: t.weight,
      color: t.color,
      align: t.align ?? "center",
      upper: t.upper,
      spacing: t.spacing,
      lineHeight: lh,
      wrap: lines > 1 || (x1 - x0) < s.w * 0.9,
    };
  });
  return {
    key: s.key,
    cardWidth: s.w,
    title: s.title,
    image: `/templates/${s.key}.jpg`,
    imageSd: `/templates/${s.key}-sd.jpg`,
    cardRatio,
    nativeRatio,
    // semua rasio punya susunan di templateScenesNew.ts (asli + hasil modifikasi)
    ratios: ["9:16", "1:1"],
    fields: s.fields,
    layers,
    summary: s.summary,
  };
}

const DATE_LINE = "{tgl} {bulan} {tahun}";

export const NEW_TEMPLATE_SPECS: Spec[] = [
  /* 1 — Seminar akademik */
  {
    key: "seminar-ai-akademik",
    title: "Seminar Akademik",
    w: 1240,
    h: 1748,
    fields: [
      f("judul", "Judul acara", "Seminar Akademik", 30),
      f("subjudul", "Sub judul", "Pengenalan AI", 30),
      f("tanggal", "Tanggal acara", "2029-05-21", 10, "date"),
      f("waktu", "Waktu", "10.30 WIB", 16),
      f("tempat", "Nama gedung", "Gedung Rentago", 30),
      f("alamat", "Alamat", "Jl. Mangga Muda 17A, Cilandak, Jakarta Selatan 12310", 80),
    ],
    texts: [
      { id: "judul", text: "{judul}", box: [290, 300, 950, 430], font: "nunito", weight: 900, color: "#0b5cad", upper: true, spacing: -0.02 },
      { id: "subjudul", text: "{subjudul}", box: [360, 585, 880, 662], font: "nunito", weight: 700, color: "#111111" },
      { id: "tanggal", text: "{tgl} {bulan}\n{tahun}", box: [300, 750, 640, 920], font: "nunito", weight: 800, color: "#1769b8", align: "left", lines: 2, lh: 1.05 },
      { id: "waktu", text: "{waktu}", box: [760, 760, 1000, 915], font: "nunito", weight: 800, color: "#1769b8", align: "left", lines: 2, lh: 1.05 },
      { id: "tempat", text: "{tempat}", box: [300, 965, 1080, 1025], font: "nunito", weight: 800, color: "#ffffff", align: "left" },
      { id: "alamat", text: "{alamat}", box: [300, 1025, 1080, 1066], font: "nunito", weight: 500, color: "#ffffff", align: "left" },
    ],
    summary: (v) => ({
      eventTitle: `${v.judul} ${v.subjudul}`.trim(),
      hostNames: v.tempat,
      eventDate: `${formatLongDate(v.tanggal)} • ${v.waktu}`,
      eventLocation: v.alamat,
    }),
  },

  /* 2 — Digital marketing workshop */
  {
    key: "digital-marketing-workshop",
    title: "Digital Marketing Workshop",
    w: 1240,
    h: 1748,
    fields: [
      f("brand", "Nama brand", "Whatever, Inc.", 30),
      f("judul", "Judul", "Digital Marketing Workshop", 40),
      f("tagline", "Tagline", "Master Strategies, Boost Engagement, and Elevate Your Online Presence", 110),
      f("tanggal", "Tanggal acara", "2026-01-20", 10, "date"),
      f("waktu", "Waktu", "08:00 AM - 12:00 AM", 24),
      f("alamat", "Alamat", "123 Anywhere St., Any City, ST 12345", 70),
      f("kontak", "Kontak", "123-456-7890\nwww.reallygreatsite.com", 80),
    ],
    texts: [
      { id: "brand", text: "{brand}", box: [120, 105, 520, 175], font: "nunito", weight: 500, color: "#222222", align: "left" },
      { id: "judul", text: "{judul}", box: [120, 320, 880, 670], font: "nunito", weight: 900, color: "#1e1b1a", align: "left", upper: true, lines: 3, lh: 1.0 },
      { id: "tagline", text: "{tagline}", box: [120, 690, 800, 870], font: "nunito", weight: 500, color: "#2a2a2a", align: "left", lines: 3, lh: 1.35 },
      { id: "tanggal", text: "{hari}, {tgl} {bulan} {tahun}", box: [120, 1020, 600, 1080], font: "nunito", weight: 700, color: "#ffffff", align: "left" },
      { id: "waktu", text: "{waktu}", box: [120, 1080, 600, 1125], font: "nunito", weight: 500, color: "#ffffff", align: "left" },
      { id: "alamat", text: "{alamat}", box: [120, 1125, 600, 1175], font: "nunito", weight: 500, color: "#ffffff", align: "left", lines: 2 },
      { id: "kontak", text: "{kontak}", box: [120, 1520, 600, 1645], font: "nunito", weight: 600, color: "#1e1e1e", align: "left", lines: 2 },
    ],
    summary: (v) => ({
      eventTitle: v.judul,
      hostNames: v.brand,
      eventDate: `${formatLongDate(v.tanggal)} • ${v.waktu}`,
      eventLocation: v.alamat,
    }),
  },

  /* 3 — Bazar Natal */
  {
    key: "bazar-natal",
    title: "Bazar Natal",
    w: 1240,
    h: 1748,
    fields: [
      f("kicker", "Teks atas", "Datang & hadirilah!", 30),
      f("judul", "Judul", "Bazar Natal", 20),
      f("deskripsi", "Deskripsi", "Ayo ramaikan Bazar Amal Natal dengan berbagai makanan, minuman, kerajinan, dan hadiah menarik, di mana sebagian hasilnya disalurkan untuk membantu yang membutuhkan.", 220),
      f("tanggal", "Tanggal acara", "2035-12-25", 10, "date"),
      f("waktu", "Waktu", "08:00 - 12:00 WIB", 20),
      f("lokasi", "Lokasi", "Lapangan Selera Realti", 40),
      f("info", "Kontak", "Informasi lebih lanjut hubungi:\n021 123 456 7890", 80),
    ],
    texts: [
      { id: "kicker", text: "{kicker}", box: [340, 785, 900, 855], font: "nunito", weight: 800, color: "#ffffff", upper: true, spacing: 0.05 },
      { id: "judul", text: "{judul}", box: [135, 885, 1115, 1100], font: "script", color: ["#f7e08a", "#c7913c"], lines: 1, lh: 1.0 },
      { id: "deskripsi", text: "{deskripsi}", box: [150, 1120, 1090, 1260], font: "nunito", weight: 500, color: "#ffffff", lines: 3, lh: 1.3 },
      { id: "tanggal", text: "{tgl} {BULAN} {tahun} | PUKUL {waktu}", box: [125, 1300, 1115, 1380], font: "nunito", weight: 800, color: "#ffffff", upper: true },
      { id: "lokasi", text: "{lokasi}", box: [315, 1395, 925, 1462], font: "nunito", weight: 800, color: "#ffffff", upper: true },
      { id: "info", text: "{info}", box: [330, 1505, 910, 1600], font: "nunito", weight: 600, color: "#ffffff", lines: 2 },
    ],
    summary: (v) => ({
      eventTitle: v.judul,
      hostNames: "Bazar Amal Natal",
      eventDate: `${formatLongDate(v.tanggal)} • ${v.waktu}`,
      eventLocation: v.lokasi,
    }),
  },

  /* 4 — Music party */
  {
    key: "music-party",
    title: "Music Party",
    w: 1240,
    h: 1748,
    fields: [
      f("judul1", "Judul baris 1", "MUSIC", 20),
      f("judul2", "Judul baris 2", "PARTY", 20),
      f("tagline", "Tagline", "Feel the rhythm, enjoy the night, and dance without limits.", 100),
      f("kategori", "Kategori", "MUSIC FOOD DRINK", 30),
      f("tanggal", "Tanggal acara", "2030-07-28", 10, "date"),
      f("jam", "Jam", "AT 03:00 PM", 20),
      f("aksi", "Ajakan", "JOIN NOW", 20),
      f("alamat", "Alamat", "123 Anywhere st., Any City, ST 12345", 70),
    ],
    texts: [
      { id: "judul1", text: "{judul1}", box: [240, 530, 1030, 740], font: "cinzel", weight: 700, color: "#ffffff", upper: true },
      { id: "judul2", text: "{judul2}", box: [185, 740, 1070, 960], font: "cinzel", weight: 700, color: "#ffffff", upper: true },
      { id: "tagline", text: "{tagline}", box: [330, 980, 910, 1060], font: "nunito", weight: 500, color: "#ffffff", lines: 2 },
      { id: "kategori", text: "{kategori}", box: [235, 1135, 1005, 1262], font: "nunito", weight: 800, color: "#ffffff", upper: true },
      { id: "tanggal", text: "{hari}\n{tgl} {BULAN}", box: [260, 1320, 580, 1440], font: "nunito", weight: 700, color: "#ffffff", align: "left", upper: true, lines: 2 },
      { id: "jam", text: "{jam}\n{aksi}", box: [640, 1320, 980, 1440], font: "nunito", weight: 700, color: "#ffffff", align: "right", upper: true, lines: 2 },
      { id: "alamat", text: "{alamat}", box: [280, 1470, 960, 1590], font: "nunito", weight: 500, color: "#ffffff", lines: 2 },
    ],
    summary: (v) => ({
      eventTitle: `${v.judul1} ${v.judul2}`.trim(),
      hostNames: v.kategori,
      eventDate: `${formatLongDate(v.tanggal)} • ${v.jam}`,
      eventLocation: v.alamat,
    }),
  },

  /* 5 — Jazz night */
  {
    key: "jazz-night",
    title: "Jazz Night",
    w: 1240,
    h: 1748,
    fields: [
      f("kicker", "Teks atas", "LIVE JAZZ", 20),
      f("judul", "Judul", "Jazz Night", 20),
      f("subjudul", "Sub judul", "You're invited", 30),
      f("tanggal", "Tanggal acara", "2030-10-18", 10, "date"),
      f("jam", "Jam", "7:30 PM", 16),
      f("lokasi", "Lokasi", "The Barnhouse Brewery, 123 Anywhere St., Any City", 90),
      f("rsvp", "RSVP", "RSVP by October 10 at hello@reallygreatsite.com", 90),
    ],
    texts: [
      { id: "kicker", text: "{kicker}", box: [440, 868, 780, 922], font: "nunito", weight: 700, color: "#ffffff", upper: true, spacing: 0.3 },
      { id: "judul", text: "{judul}", box: [110, 958, 1100, 1200], font: "nunito", weight: 900, color: "#ffffff" },
      { id: "subjudul", text: "{subjudul}", box: [290, 1225, 930, 1332], font: "nunito", weight: 700, color: "#ffffff" },
      { id: "tanggal", text: "{hari}, {tgl} {bulan} {tahun}", box: [350, 1388, 870, 1448], font: "nunito", weight: 700, color: "#ffffff" },
      { id: "jam", text: "{jam}", box: [520, 1462, 700, 1528], font: "nunito", weight: 700, color: "#ffffff" },
      { id: "lokasi", text: "{lokasi}", box: [110, 1535, 1105, 1590], font: "nunito", weight: 600, color: "#ffffff" },
      { id: "rsvp", text: "{rsvp}", box: [185, 1595, 1030, 1650], font: "nunito", weight: 600, color: "#ffffff" },
    ],
    summary: (v) => ({
      eventTitle: `${v.kicker} ${v.judul}`.trim(),
      hostNames: v.subjudul,
      eventDate: `${formatLongDate(v.tanggal)} • ${v.jam}`,
      eventLocation: v.lokasi,
    }),
  },

  /* 6 — Hype after dawn */
  {
    key: "hype-after-dawn",
    title: "Hype After Dawn",
    w: 1240,
    h: 1748,
    fields: [
      f("atas", "Teks atas", "UNDERGROUND EXPERIENCE", 30),
      f("judul1", "Judul baris 1", "HYPE", 12),
      f("judul2", "Judul baris 2", "AFTER DAWN", 20),
      f("hari", "Hari", "SATURDAY", 20),
      f("waktu", "Waktu", "MIDNIGHT", 20),
      f("tempat", "Tempat", "SECRET INDUSTRIAL VENUE", 40),
      f("deskripsi", "Deskripsi", "PURE RHYTHM, RAW ENERGY, UNDERGROUND VIBES AWAIT", 100),
      f("lokasi", "Lokasi", "LOCATION REVEALED AFTER REGISTRATION", 60),
      f("web", "Website", "WWW.REALLYGREATSITE.COM", 40),
    ],
    texts: [
      { id: "atas", text: "{atas}", box: [600, 110, 1120, 215], font: "nunito", weight: 600, color: "#ffffff", align: "right", upper: true, spacing: 0.1, lines: 2 },
      { id: "judul1", text: "{judul1}", box: [295, 905, 945, 1040], font: "cinzel", weight: 700, color: "#f3efe3", upper: true },
      { id: "judul2", text: "{judul2}", box: [95, 1065, 1145, 1165], font: "nunito", weight: 900, color: "#111111", upper: true },
      { id: "deskripsi", text: "{deskripsi}", box: [110, 1200, 405, 1340], font: "nunito", weight: 500, color: "#111111", align: "left", lines: 4 },
      { id: "hari", text: "{hari}\n{waktu}\n{tempat}", box: [680, 1200, 1060, 1340], font: "nunito", weight: 900, color: "#111111", align: "left", upper: true, lines: 3, lh: 1.05 },
      { id: "lokasi", text: "{lokasi}", box: [660, 1400, 1080, 1500], font: "nunito", weight: 800, color: "#111111", upper: true, lines: 3 },
      { id: "web", text: "{web}", box: [680, 1585, 1060, 1620], font: "nunito", weight: 700, color: "#111111", align: "left" },
    ],
    summary: (v) => ({
      eventTitle: `${v.judul1} ${v.judul2}`.trim(),
      hostNames: v.hari,
      eventDate: `${v.hari} • ${v.waktu}`,
      eventLocation: v.tempat,
    }),
  },

  /* 7 — Tahun baru cocktail */
  {
    key: "tahun-baru-cocktail",
    title: "Cheers to the New Year",
    w: 1240,
    h: 1748,
    fields: [
      f("judul1", "Judul baris 1", "Cheers to the", 30),
      f("judul2", "Judul baris 2", "New Year", 20),
      f("subjudul", "Sub judul", "A NYE Soirée by Luca", 40),
      f("tanggal", "Tanggal acara", "2030-12-31", 10, "date"),
      f("jam", "Jam", "8PM—2AM", 16),
      f("alamat", "Alamat", "123 Anywhere St., Any City", 60),
      f("rsvp", "RSVP", "RSVP to Luca at +123-456-7890 by 24 December", 90),
    ],
    texts: [
      { id: "judul1", text: "{judul1}", box: [245, 150, 995, 280], font: "playfair", weight: 400, color: "#1d1d1d", upper: true, spacing: -0.02 },
      { id: "judul2", text: "{judul2}", box: [125, 275, 1110, 520], font: "playfairItalic", weight: 400, color: "#111111" },
      { id: "subjudul", text: "{subjudul}", box: [365, 535, 875, 585], font: "nunito", weight: 700, color: "#111111", upper: true, spacing: 0.04 },
      { id: "tanggal", text: "{tgl} {BULAN}\n{jam}", box: [450, 1325, 790, 1440], font: "nunito", weight: 700, color: "#111111", upper: true, lines: 2 },
      { id: "alamat", text: "{alamat}", box: [405, 1465, 835, 1505], font: "nunito", weight: 600, color: "#111111", upper: true },
      { id: "rsvp", text: "{rsvp}", box: [380, 1520, 860, 1595], font: "nunito", weight: 600, color: "#111111", upper: true, lines: 2 },
    ],
    summary: (v) => ({
      eventTitle: `${v.judul1} ${v.judul2}`.trim(),
      hostNames: v.subjudul,
      eventDate: `${formatLongDate(v.tanggal)} • ${v.jam}`,
      eventLocation: v.alamat,
    }),
  },

  /* 8 — Tennis competition */
  {
    key: "tennis-competition",
    title: "Tennis Competition",
    w: 1240,
    h: 1748,
    fields: [
      f("kicker", "Teks atas", "Join us", 20),
      f("judul1", "Judul baris 1", "Tennis", 20),
      f("judul2", "Judul baris 2", "Competition", 20),
      f("tanggal", "Tanggal acara", "2030-08-18", 10, "date"),
      f("jam", "Jam", "from 6-9pm", 20),
      f("tempat", "Tempat", "Really Great Place", 40),
      f("alamat", "Alamat", "123 Anywhere St., Any City", 60),
      f("web", "Website", "anythingyouwant.com", 40),
    ],
    texts: [
      { id: "kicker", text: "{kicker}", box: [535, 70, 690, 120], font: "playfairItalic", weight: 700, color: "#0b8ab5" },
      { id: "judul1", text: "{judul1}", box: [195, 140, 1050, 300], font: "nunito", weight: 900, color: "#0a8fb0", upper: true },
      { id: "judul2", text: "{judul2}", box: [195, 320, 1050, 515], font: "nunito", weight: 900, color: "#0a8fb0", upper: true },
      { id: "tanggal", text: "{tgl} {bulan} {tahun} {jam}", box: [50, 1515, 580, 1575], font: "playfair", weight: 700, color: "#ffffff", align: "left" },
      { id: "tempat", text: "{tempat}", box: [50, 1575, 580, 1625], font: "playfair", weight: 700, color: "#ffffff", align: "left" },
      { id: "alamat", text: "{alamat}", box: [50, 1625, 580, 1665], font: "playfair", weight: 700, color: "#ffffff", align: "left" },
      { id: "web", text: "{web}", box: [55, 1660, 475, 1705], font: "playfair", weight: 700, color: "#0a8fb0", align: "left" },
    ],
    summary: (v) => ({
      eventTitle: `${v.judul1} ${v.judul2}`.trim(),
      hostNames: v.tempat,
      eventDate: `${formatLongDate(v.tanggal)} • ${v.jam}`,
      eventLocation: v.alamat,
    }),
  },

  /* 9 — Bowling / ulang tahun (kartu persegi) */
  {
    key: "bowling-ulang-tahun",
    title: "Yuk Bowling Bersama",
    w: 1654,
    h: 1654,
    fields: [
      f("kicker", "Teks atas", "Ini Hari Ulang Tahun XXX Ke-21", 40),
      f("judul", "Judul (2 baris)", "YUK BOWLING\nBERSAMA!", 40),
      f("tanggal", "Tanggal acara", "2020-07-11", 10, "date"),
      f("waktu", "Waktu", "15.00 sampai 16.00", 30),
      f("lokasi", "Nama tempat", "Arena Bowling Jaya", 40),
      f("alamat", "Alamat", "Jl. Anjungan I No. 23, Tangerang", 60),
      f("rsvp", "RSVP", "RSVP melalui XXX (021) 4567890", 60),
    ],
    texts: [
      { id: "kicker", text: "{kicker}", box: [870, 500, 1590, 560], font: "nunito", weight: 500, color: "#ffffff", align: "right", spacing: 0.08 },
      { id: "judul", text: "{judul}", box: [650, 620, 1590, 890], font: "nunito", weight: 900, color: "#ffff1a", align: "right", upper: true, lines: 2, lh: 1.05 },
      { id: "detail", text: "{tgl} {bulan} {tahun} | {waktu}\n{lokasi}\n{alamat}", box: [890, 930, 1590, 1090], font: "nunito", weight: 500, color: "#ffffff", align: "right", lines: 3 },
      { id: "rsvp", text: "{rsvp}", box: [830, 1165, 1590, 1210], font: "nunito", weight: 800, color: "#ffff1a", align: "right", upper: true, spacing: 0.12 },
    ],
    summary: (v) => ({
      eventTitle: v.judul.replace(/\n/g, " "),
      hostNames: v.lokasi,
      eventDate: `${formatLongDate(v.tanggal)} • ${v.waktu}`,
      eventLocation: v.alamat,
    }),
  },

  /* 10 — Basket komunitas */
  {
    key: "basket-komunitas",
    title: "Undangan Komunitas Basket",
    w: 1240,
    h: 1748,
    fields: [
      f("kicker", "Teks atas", "JOIN US!", 20),
      f("judul1", "Judul baris 1", "UNDANGAN", 20),
      f("komunitas", "Sub judul", "KOMUNITAS OLAHRAGA", 30),
      f("judul2", "Judul baris 2", "BASKET", 20),
      f("tagline", "Tagline", "Main bersama, sehat bersama, solid selamanya!", 80),
      f("tanggal", "Tanggal acara", "2038-10-29", 10, "date"),
      f("waktu", "Waktu", "10.00 - SELESAI", 24),
      f("lokasi", "Lokasi", "JL. MANGGA MUDA 17A, CILANDAK,", 60),
      f("kota", "Kota", "JAKARTA SELATAN 12310", 40),
      f("acara", "Acara (satu per baris)", "Latihan rutin\nHadiah menarik\nMakanan ringan & minum", 160),
    ],
    texts: [
      { id: "kicker", text: "{kicker}", box: [405, 225, 820, 275], font: "nunito", weight: 800, color: "#a33a2a", upper: true, spacing: 0.1 },
      { id: "judul1", text: "{judul1}", box: [160, 355, 1080, 475], font: "nunito", weight: 900, color: "#000b6b", upper: true },
      { id: "komunitas", text: "{komunitas}", box: [175, 495, 1065, 545], font: "nunito", weight: 500, color: "#000b6b", upper: true, spacing: 0.25 },
      { id: "judul2", text: "{judul2}", box: [205, 560, 1035, 680], font: "nunito", weight: 900, color: "#000b6b", upper: true, spacing: 0.2 },
      { id: "tagline", text: "{tagline}", box: [170, 770, 1070, 805], font: "nunito", weight: 500, color: "#000b6b", upper: true, spacing: 0.1 },
      { id: "lbl1", text: "HARI & TANGGAL", box: [265, 868, 620, 905], font: "nunito", weight: 800, color: "#000b6b", align: "left", upper: true },
      { id: "hari", text: "{hari}, {tgl} {BULAN} {tahun}", box: [265, 912, 760, 955], font: "nunito", weight: 700, color: "#000b6b", align: "left", upper: true },
      { id: "lbl2", text: "WAKTU", box: [265, 1012, 420, 1045], font: "nunito", weight: 800, color: "#000b6b", align: "left", upper: true },
      { id: "waktu", text: "{waktu}", box: [265, 1058, 620, 1098], font: "nunito", weight: 700, color: "#000b6b", align: "left", upper: true },
      { id: "lbl3", text: "LOKASI", box: [265, 1160, 430, 1192], font: "nunito", weight: 800, color: "#000b6b", align: "left", upper: true },
      { id: "lokasi", text: "{lokasi}\n{kota}", box: [265, 1205, 860, 1275], font: "nunito", weight: 700, color: "#000b6b", align: "left", upper: true, lines: 2 },
      { id: "lblAcara", text: "ACARA", box: [125, 1325, 330, 1400], font: "nunito", weight: 800, color: "#ffffff", upper: true },
      { id: "acara", text: "{acara}", box: [160, 1420, 625, 1535], font: "nunito", weight: 800, color: "#000b6b", align: "left", lines: 3 },
    ],
    summary: (v) => ({
      eventTitle: `${v.judul1} ${v.judul2}`.trim(),
      hostNames: v.komunitas,
      eventDate: `${formatLongDate(v.tanggal)} • ${v.waktu}`,
      eventLocation: `${v.lokasi} ${v.kota}`,
    }),
  },
];

export const NEW_TEMPLATES: InvitationTemplate[] = NEW_TEMPLATE_SPECS.map(build);
export const NEW_TEMPLATE_KEYS = NEW_TEMPLATE_SPECS.map((s) => s.key);
