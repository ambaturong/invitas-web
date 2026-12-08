import type { InvitationTemplate, Scene, ScenePiece, SceneLayer } from "./templates";
import { NEW_TEMPLATES } from "./templatesNew";

/**
 * Susunan ulang 10 template baru untuk rasio 1:1 dan 9:16 (16:9 dihentikan).
 * Gambar kartu tetap utuh (tanpa blur), teks tetap bisa diedit.
 *
 * - 1:1  : artwork kartu dipasang lebar penuh di bagian atas kanvas (dipotong vertikal,
 *          tanpa gepeng), lalu seluruh blok teks disusun ulang di bagian bawah dan
 *          diposisikan ulang di tengah dengan skala seragam.
 * - 9:16 : kartu dilebarkan penuh. Desain dengan latar polos dipisah dengan jeda warna
 *          ("gap"); desain lain dipotong sisi kiri-kanannya ("cover") dan teks yang
 *          akan terpotong digeser agar tetap terbaca.
 * Semua koordinat scene dalam piksel kanvas HD.
 */

type Rect = [number, number, number, number];
type Canvas = "1:1" | "9:16";

interface Layout {
  bg: string;
  mode916: "gap" | "cover";
  /** untuk mode gap: posisi potong kartu (piksel kartu) */
  split?: number;
  /** 1:1: tinggi area artwork di kanvas (piksel HD) */
  band11?: number;
  /** 1:1: letak artwork di kanvas dan asalnya di kartu */
  artPos?: "top" | "bottom";
  /** 1:1: baris kartu tempat artwork mulai diambil (jika artPos = top) */
  artFrom?: number;
  /** 1:1: warna teks yang diganti karena latar artwork berubah (id teks -> warna) */
  colors11?: Record<string, string>;
  /** 1:1: warna latar bawah (bila berbeda dari bg) */
  bg11?: string;
  /** 1:1: kotak teks yang diletakkan langsung di atas artwork (koordinat kanvas HD) */
  box11?: Record<string, [number, number, number, number]>;
}

const LAYOUT: Record<string, Layout> = {
  "seminar-ai-akademik": { bg: "#f4f6f9", mode916: "gap", split: 1100, artPos: "bottom", colors11: { tempat: "#0b3a6e", alamat: "#0b3a6e" } },
  "digital-marketing-workshop": {
    bg: "#e6e4e2",
    mode916: "gap",
    split: 862,
    artPos: "bottom",
    colors11: { tanggal: "#1e1b1a", waktu: "#1e1b1a", alamat: "#1e1b1a" },
  },
  "bazar-natal": { bg: "#9b1d22", mode916: "cover", artPos: "top" },
  "music-party": { bg: "#120a0d", mode916: "cover", artPos: "top" },
  "jazz-night": { bg: "#7f55dc", mode916: "gap", split: 1290, artPos: "top" },
  "hype-after-dawn": {
    bg: "#0f0d0c",
    mode916: "cover",
    artPos: "top",
    band11: 800,
    bg11: "#efeade",
    colors11: { atas: "#111111", judul1: "#111111" },
  },
  "tahun-baru-cocktail": { bg: "#e6e5df", mode916: "gap", split: 1290, artPos: "top", artFrom: 500 },
  "tennis-competition": {
    bg: "#bcd8ea",
    mode916: "cover",
    artPos: "top",
    artFrom: 640,
    colors11: { tanggal: "#0b2f4a", tempat: "#0b2f4a", alamat: "#0b2f4a" },
  },
  "bowling-ulang-tahun": { bg: "#03102c", mode916: "gap", split: 1250, artPos: "top" },
  "basket-komunitas": {
    bg: "#ffffff",
    mode916: "cover",
    artPos: "bottom",
    band11: 760,
    box11: {
      // label ACARA tepat di atas pil biru pada artwork (artwork dipasang di bawah kanvas)
      lblAcara: [218, 1440, 575, 1540],
      acara: [279, 1590, 1300, 1820],
    },
  },
};

const CANVAS: Record<Canvas, [number, number]> = {
  "1:1": [2160, 2160],
  "9:16": [2160, 3840],
};

const SAFE = 90; // margin aman di tepi kanvas (piksel HD)

function cardH(t: InvitationTemplate) {
  return t.cardWidth / t.cardRatio;
}

/** Potongan kartu (piksel kartu) -> potongan persen untuk ScenePiece. */
function pctRect(t: InvitationTemplate, r: Rect): Rect {
  const H = cardH(t);
  return [(r[0] / t.cardWidth) * 100, (r[1] / H) * 100, (r[2] / t.cardWidth) * 100, (r[3] / H) * 100];
}

/** Potongan kartu dipasang di (x, y) dengan skala s; tinggi mengikuti rasio asli (tanpa gepeng). */
function piece(t: InvitationTemplate, src: Rect, x: number, y: number, s: number): ScenePiece {
  return {
    src: pctRect(t, src),
    dst: [x, y, x + (src[2] - src[0]) * s, y + (src[3] - src[1]) * s],
  };
}

/** Kotak teks kartu dalam piksel kartu. */
function layerBoxPx(t: InvitationTemplate, id: string): Rect | null {
  const l = t.layers.find((x) => x.id === id);
  if (!l) return null;
  const H = cardH(t);
  const [a, b, c, d] = l.box;
  return [(a / 100) * t.cardWidth, (b / 100) * H, (c / 100) * t.cardWidth, (d / 100) * H];
}

/** Semua kotak teks kartu dipetakan dengan skala seragam k dan geser (ox, oy). */
function mapLayers(
  t: InvitationTemplate,
  k: number,
  ox: number,
  oy: number,
  skip: string[] = []
): SceneLayer[] {
  const out: SceneLayer[] = [];
  for (const l of t.layers) {
    if (skip.includes(l.id)) continue;
    const r = layerBoxPx(t, l.id);
    if (!r) continue;
    const [x0, y0, x1, y1] = r;
    out.push({ id: l.id, box: [x0 * k + ox, y0 * k + oy, x1 * k + ox, y1 * k + oy], k });
  }
  return out;
}

/**
 * 1:1 — artwork lebar penuh (potongan atas atau bawah kartu, tanpa gepeng),
 * blok teks disusun ulang di sisa kanvas: lebar kotak penuh, ukuran huruf
 * mengikuti tinggi yang tersedia.
 */
function scene11(t: InvitationTemplate, L: Layout): Scene {
  const [CW, CH] = CANVAS["1:1"];
  const W = t.cardWidth;
  const H = cardH(t);
  const s = CW / W; // lebar kartu = lebar kanvas
  const band = L.band11 ?? 950;
  const srcH = Math.min(H, band / s); // tinggi potongan kartu yang sebanding dengan area artwork
  const artFrom = L.artPos === "bottom" ? H - srcH : L.artFrom ?? 0;
  const art: ScenePiece = piece(t, [0, artFrom, W, artFrom + srcH], 0, L.artPos === "bottom" ? CH - band : 0, s);

  // blok teks = rentang vertikal semua kotak teks kartu, ditaruh di sisa area
  const boxes = t.layers.map((l) => layerBoxPx(t, l.id)).filter((r): r is Rect => !!r);
  const tTop = Math.min(...boxes.map((b) => b[1]));
  const tBot = Math.max(...boxes.map((b) => b[3]));
  const textTop = L.artPos === "bottom" ? SAFE : band + SAFE;
  const avail = CH - band - 2 * SAFE;
  const ky = Math.min(s, avail / (tBot - tTop)); // skala tinggi dan ukuran huruf
  const oy = textTop + (avail - (tBot - tTop) * ky) / 2 - tTop * ky;
  const ox = 0; // lebar kotak tetap penuh (kx = s), teks tidak diperkecil secara horizontal
  const layers = t.layers
    .filter((l) => layerBoxPx(t, l.id))
    .map((l) => {
      const [x0, y0, x1, y1] = layerBoxPx(t, l.id)!;
      const color = L.colors11?.[l.id];
      const box = L.box11?.[l.id] ?? [x0 * s + ox, y0 * ky + oy, x1 * s + ox, y1 * ky + oy];
      return {
        id: l.id,
        box: box as [number, number, number, number],
        k: ky,
        ...(color ? { color } : {}),
      };
    });
  return { bg: L.bg11 ?? L.bg, pieces: [art], layers };
}

/** Geser kotak teks yang terpotong tepi kanvas (mode cover) agar tetap masuk area aman. */
function keepInside(layers: SceneLayer[]): SceneLayer[] {
  const [CW] = CANVAS["9:16"];
  return layers.map((l) => {
    const [x0, y0, x1, y1] = l.box;
    let dx = 0;
    if (x0 < SAFE) dx = SAFE - x0;
    else if (x1 > CW - SAFE) dx = CW - SAFE - x1;
    return dx === 0 ? l : { ...l, box: [x0 + dx, y0, x1 + dx, y1] };
  });
}

/** 9:16 — kartu dilebarkan penuh. */
function scene916(t: InvitationTemplate, L: Layout): Scene {
  const [CW, CH] = CANVAS["9:16"];
  const W = t.cardWidth;
  const H = cardH(t);
  if (L.mode916 === "gap") {
    const s = CW / W;
    const split = L.split ?? H / 2;
    const gap = CH - H * s;
    return {
      bg: L.bg,
      pieces: [
        piece(t, [0, 0, W, split], 0, 0, s),
        piece(t, [0, split, W, H], 0, split * s + gap, s),
      ],
      layers: mapLayers(t, s, 0, 0).map((l) => {
        const card = layerBoxPx(t, l.id)!;
        return card[1] >= split ? { ...l, box: [l.box[0], l.box[1] + gap, l.box[2], l.box[3] + gap] } : l;
      }),
    };
  }
  const s = CH / H;
  const ox = (CW - W * s) / 2;
  return {
    bg: L.bg,
    pieces: [piece(t, [0, 0, W, H], ox, 0, s)],
    layers: keepInside(mapLayers(t, s, ox, 0)),
  };
}

function buildScenes(t: InvitationTemplate): Partial<Record<"1:1" | "9:16", Scene>> {
  const L = LAYOUT[t.key];
  if (!L) return {};
  return { "1:1": scene11(t, L), "9:16": scene916(t, L) };
}

export const NEW_SCENES: Record<string, Partial<Record<"1:1" | "9:16", Scene>>> = Object.fromEntries(
  NEW_TEMPLATES.map((t) => [t.key, buildScenes(t)])
);
