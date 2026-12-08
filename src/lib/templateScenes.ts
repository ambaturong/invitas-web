import { NEW_SCENES } from "./templateScenesNew";
import {
  TEMPLATES,
  RATIO_SIZES,
  type InvitationTemplate,
  type Scene,
  type SceneShape,
  type ScenePiece,
  type SceneLayer,
} from "./templates";

/**
 * Susunan ulang template untuk tiap rasio. Gambar kartu dipotong-potong (pieces) lalu dipasang
 * di posisi baru pada kanvas, dan teks ditata ulang. Semua angka dalam piksel kanvas HD:
 * 1:1 = 2160x2160, 9:16 = 2160x3840, 16:9 = 3840x2160.
 */

type Map = { sx: number; sy: number; ox: number; oy: number; k: number };
type Over = { box?: [number, number, number, number]; k?: number; dy?: number; dx?: number; skip?: boolean };

const cardH = (t: InvitationTemplate) => t.cardWidth / t.cardRatio;

/** Pindahkan semua teks dari kartu ke kanvas dengan peta linear sederhana. */
function fromCard(t: InvitationTemplate, m: Map, over: Record<string, Over> = {}): SceneLayer[] {
  const H = cardH(t);
  const out: SceneLayer[] = [];
  for (const l of t.layers) {
    const o = over[l.id] ?? {};
    if (o.skip) continue;
    const [x0, y0, x1, y1] = l.box;
    const base: [number, number, number, number] = [
      m.ox + (x0 / 100) * t.cardWidth * m.sx,
      m.oy + (y0 / 100) * H * m.sy,
      m.ox + (x1 / 100) * t.cardWidth * m.sx,
      m.oy + (y1 / 100) * H * m.sy,
    ];
    const box = o.box ?? (base.map((n, i) => n + (i % 2 === 0 ? o.dx ?? 0 : o.dy ?? 0)) as typeof base);
    out.push({ id: l.id, box, k: (o.k ?? 1) * m.k });
  }
  return out;
}

/** Pasang potongan kartu memakai peta seragam (skala s, geser ox/oy). */
function put(
  t: InvitationTemplate,
  src: [number, number, number, number],
  m: { s: number; ox: number; oy: number },
  extra: Partial<ScenePiece> = {}
): ScenePiece {
  const H = cardH(t);
  return {
    src,
    dst: [
      m.ox + (src[0] / 100) * t.cardWidth * m.s,
      m.oy + (src[1] / 100) * H * m.s,
      m.ox + (src[2] / 100) * t.cardWidth * m.s,
      m.oy + (src[3] / 100) * H * m.s,
    ],
    ...extra,
  };
}

/** Pasang potongan di pojok kanvas dengan skala s dari ukuran aslinya. */
function corner(
  t: InvitationTemplate,
  src: [number, number, number, number],
  anchor: "tl" | "tr" | "bl" | "br",
  s: number,
  W: number,
  H: number,
  extra: Partial<ScenePiece> = {}
): ScenePiece {
  const w = ((src[2] - src[0]) / 100) * t.cardWidth * s;
  const h = ((src[3] - src[1]) / 100) * cardH(t) * s;
  const x0 = anchor === "tl" || anchor === "bl" ? 0 : W - w;
  const y0 = anchor === "tl" || anchor === "tr" ? 0 : H - h;
  return { src, dst: [x0, y0, x0 + w, y0 + h], ...extra };
}

/** Pasang potongan berpusat di (cx, cy) dengan skala s. */
function centered(
  t: InvitationTemplate,
  src: [number, number, number, number],
  cx: number,
  cy: number,
  s: number,
  extra: Partial<ScenePiece> = {}
): ScenePiece {
  const w = ((src[2] - src[0]) / 100) * t.cardWidth * s;
  const h = ((src[3] - src[1]) / 100) * cardH(t) * s;
  return { src, dst: [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], ...extra };
}

const L = (
  id: string,
  box: [number, number, number, number],
  k = 1,
  extra: Partial<SceneLayer> = {}
): SceneLayer => ({ id, box, k, ...extra });

const [W11, H11] = RATIO_SIZES["1:1"];
const [W916, H916] = RATIO_SIZES["9:16"];
const [W169, H169] = RATIO_SIZES["16:9"];

/* ------------------------------------------------------------------ Ulang tahun */
const bd = TEMPLATES["ulang-tahun"];
const BD_BG = { radial: ["#3e3e70", "#383658"] as [string, string] };
const BD_KEY: [number, number] = [96, 150];
const BD = {
  tl: [0, 0, 33, 23] as [number, number, number, number],
  tr: [76, 0, 100, 16] as [number, number, number, number],
  bl: [0, 79, 26, 100] as [number, number, number, number],
  br: [65, 77, 100, 100] as [number, number, number, number],
  frame: [41.5, 63.8, 58.8, 72.4] as [number, number, number, number],
};

function bdCorners(W: number, H: number, s: number): ScenePiece[] {
  const k = { mode: "key-light" as const, key: BD_KEY };
  return [
    corner(bd, BD.tl, "tl", s, W, H, k),
    corner(bd, BD.tr, "tr", s, W, H, k),
    corner(bd, BD.bl, "bl", s, W, H, k),
    corner(bd, BD.br, "br", s, W, H, k),
  ];
}

const bd916Map: Map = { sx: 1, sy: 1.15, ox: 0, oy: 60, k: 1.06 };
const bd11Map: Map = { sx: 1, sy: 0.7, ox: 0, oy: 40, k: 0.72 };

function bdFrameAt(m: Map, s: number): ScenePiece {
  const cx = ((BD.frame[0] + BD.frame[2]) / 2 / 100) * bd.cardWidth * m.sx + m.ox;
  const cy = ((BD.frame[1] + BD.frame[3]) / 2 / 100) * cardH(bd) * m.sy + m.oy;
  return centered(bd, BD.frame, cx, cy, s, { mode: "key-light", key: BD_KEY });
}

const birthday: Partial<Record<"1:1" | "9:16" | "16:9", Scene>> = {
  "9:16": {
    bg: BD_BG,
    pieces: [...bdCorners(W916, H916, 1), bdFrameAt(bd916Map, 1.1)],
    layers: fromCard(bd, bd916Map),
  },
  "1:1": {
    bg: BD_BG,
    pieces: [...bdCorners(W11, H11, 0.7), bdFrameAt(bd11Map, 0.75)],
    layers: fromCard(bd, bd11Map),
  },
  "16:9": {
    bg: BD_BG,
    pieces: [
      ...bdCorners(W169, H169, 0.95),
      centered(bd, BD.frame, 2870, 830, 1.4, { mode: "key-light", key: BD_KEY }),
    ],
    layers: [
      L("atas", [300, 240, 1620, 400]),
      L("judul", [160, 420, 1760, 1060]),
      L("pembuka", [300, 1120, 1700, 1420], 1.15),
      L("penutup", [400, 1480, 1600, 1800], 1.0),
      L("nama", [2000, 330, 3700, 480]),
      L("bulan", [2600, 500, 3140, 590]),
      L("hari", [2040, 760, 2600, 900], 1.2),
      L("tgl", [2690, 690, 3050, 970], 1.3),
      L("tahun", [3140, 760, 3700, 900], 1.2),
      L("alamat", [2040, 1100, 3700, 1260], 1.15),
      L("rsvp", [2040, 1560, 3700, 1650], 1.2),
      L("tamu", [2040, 1700, 3700, 1840], 1.1),
    ],
  },
};

/* -------------------------------------------------------------------- Pernikahan */
const wd = TEMPLATES["pernikahan"];
const WD_BG = "#fcfcfc";
const WD_LINE = "#858585";
const WD = {
  strip: [6.7, 0.9, 41.4, 100] as [number, number, number, number],
  p1: [9.6, 4.5, 38.8, 33.4] as [number, number, number, number],
  p2: [9.6, 38, 38.8, 66.9] as [number, number, number, number],
  p3: [9.6, 70, 38.8, 98.9] as [number, number, number, number],
  rose: [85, 63.2, 96.6, 96.6] as [number, number, number, number],
  pin: [50.6, 78, 53.4, 81.8] as [number, number, number, number],
};

function wdRose(x1: number, y1: number, s: number): ScenePiece {
  const w = ((WD.rose[2] - WD.rose[0]) / 100) * wd.cardWidth * s;
  const h = ((WD.rose[3] - WD.rose[1]) / 100) * cardH(wd) * s;
  return { src: WD.rose, dst: [x1 - w, y1 - h, x1, y1], mode: "key-dark", key: [215, 246], feather: [8, 8, 8, 8] };
}
function wdPin(cx: number, cy: number, s: number): ScenePiece {
  return centered(wd, WD.pin, cx, cy, s, { mode: "key-dark" });
}

const wdStripV = (x0: number, s: number): ScenePiece => ({
  src: WD.strip,
  dst: [
    x0,
    0,
    x0 + ((WD.strip[2] - WD.strip[0]) / 100) * wd.cardWidth * s,
    ((WD.strip[3] - WD.strip[1]) / 100) * cardH(wd) * s,
  ],
});

const wedding: Partial<Record<"1:1" | "9:16" | "16:9", Scene>> = {
  "16:9": {
    bg: WD_BG,
    shapes: [
      { type: "rect", box: [640, 100, 3760, 2060], color: WD_LINE, width: 8 },
      { type: "line", box: [2075, 360, 2075, 1800], color: "#c9c9c9", width: 4 },
    ],
    pieces: [wdStripV(70, 0.716), wdRose(3640, 2060, 0.85), wdPin(2238, 1005, 1.1)],
    layers: [
      L("judulAtas", [700, 230, 2000, 330], 1.3),
      L("nama1", [680, 380, 2020, 720], 1.35),
      L("dan", [1100, 720, 1600, 840], 1.3),
      L("nama2", [680, 850, 2020, 1190], 1.35),
      L("kalimat", [700, 1290, 2000, 1800], 1.25),
      L("hari", [2150, 430, 3350, 550], 1.5),
      L("tgl", [2150, 560, 3350, 680], 1.5),
      L("waktu", [2150, 700, 3350, 790], 1.4),
      L("venue", [2300, 950, 3350, 1060], 1.5),
      L("alamat", [2150, 1110, 3350, 1450], 1.3),
      L("tamu", [2150, 1620, 3350, 1860], 1.3),
    ],
  },
  "1:1": {
    bg: WD_BG,
    shapes: [{ type: "rect", box: [640, 100, 2110, 2060], color: WD_LINE, width: 8 }],
    pieces: [wdStripV(50, 0.716), wdRose(2066, 2058, 0.55), wdPin(1218, 1648, 0.95)],
    layers: [
      L("judulAtas", [700, 190, 2040, 260], 0.9),
      L("nama1", [680, 285, 2060, 520], 0.95),
      L("dan", [1100, 520, 1640, 600], 0.9),
      L("nama2", [680, 600, 2060, 840], 0.95),
      L("kalimat", [740, 900, 2000, 1220], 0.9),
      L("hari", [700, 1280, 2040, 1360], 1.0),
      L("tgl", [700, 1370, 2040, 1450], 1.0),
      L("waktu", [700, 1470, 2040, 1530], 0.95),
      L("venue", [1260, 1610, 2040, 1690], 1.0),
      L("alamat", [740, 1710, 1880, 1880], 0.95),
      L("tamu", [700, 1920, 2040, 2030], 0.95),
    ],
  },
  "9:16": {
    bg: WD_BG,
    shapes: [{ type: "rect", box: [100, 1110, 2060, 3720], color: WD_LINE, width: 8 }],
    pieces: [],
    layers: [],
  },
};

/** Pita foto horizontal di atas untuk 9:16: tiga foto kartu dipasang berjajar. */
{
  const photoW = ((WD.p1[2] - WD.p1[0]) / 100) * wd.cardWidth;
  const photoH = ((WD.p1[3] - WD.p1[1]) / 100) * cardH(wd);
  const gap = (W916 - 3 * photoW) / 4;
  const y0 = 70;
  const ph = (src: [number, number, number, number], i: number): ScenePiece => {
    const x0 = gap + i * (photoW + gap);
    return { src, dst: [x0, y0, x0 + photoW, y0 + photoH] };
  };
  wedding["9:16"] = {
    bg: WD_BG,
    shapes: [
      { type: "rect", box: [0, 0, W916, y0 * 2 + photoH], color: "#2b2b2b", width: 0, fill: true },
      { type: "rect", box: [100, 1110, 2060, 3720], color: WD_LINE, width: 8 },
    ],
    pieces: [
      ph(WD.p1, 0),
      ph(WD.p2, 1),
      ph(WD.p3, 2),
      wdRose(2066, 3716, 0.62),
      wdPin(850, 3203, 1.2),
    ],
    layers: [
      L("judulAtas", [200, 1230, 1960, 1330], 1.7),
      L("nama1", [150, 1400, 2010, 1700], 1.5),
      L("dan", [800, 1710, 1360, 1830], 1.4),
      L("nama2", [150, 1840, 2010, 2140], 1.5),
      L("kalimat", [200, 2230, 1960, 2720], 1.5),
      L("hari", [160, 2800, 1900, 2910], 1.55),
      L("tgl", [160, 2915, 1900, 3025], 1.55),
      L("waktu", [160, 3040, 1900, 3120], 1.5),
      L("venue", [900, 3160, 1900, 3250], 1.55),
      L("alamat", [200, 3270, 1860, 3470], 1.45),
      L("tamu", [200, 3500, 1860, 3640], 1.45),
    ],
  };
}

/* ------------------------------------------------------------------- Syukuran */
const sy = TEMPLATES["syukuran-7-bulan"];
const SY_BG = "#ffffff";
const SY = {
  pinkL: [0, 0, 17, 45] as [number, number, number, number],
  pinkR: [83, 0, 100, 45] as [number, number, number, number],
  clL: [0, 43, 30, 100] as [number, number, number, number],
  clR: [70, 43, 100, 100] as [number, number, number, number],
  bism: [38, 10, 62, 21] as [number, number, number, number],
  plate: [33.5, 59, 65.5, 74.5] as [number, number, number, number],
};

function syPieces(W: number, H: number, sc: number, textMap: Map, plateS: number): ScenePiece[] {
  const mul = { mode: "multiply" as const };
  const featC: [number, number, number, number] = [0, 0, 0, 0];
  const out: ScenePiece[] = [
    corner(sy, SY.pinkL, "tl", sc, W, H, { ...mul, feather: [0, 0, 90, 120] }),
    corner(sy, SY.pinkR, "tr", sc, W, H, { ...mul, feather: [90, 0, 0, 120] }),
    corner(sy, SY.clL, "bl", sc, W, H, { ...mul, feather: [0, 110, 110, 0] }),
    corner(sy, SY.clR, "br", sc, W, H, { ...mul, feather: [110, 110, 0, 0] }),
  ];
  void featC;
  const px = (pct: number) => (pct / 100) * sy.cardWidth * textMap.sx + textMap.ox;
  const py = (pct: number) => (pct / 100) * cardH(sy) * textMap.sy + textMap.oy;
  out.push(
    centered(sy, SY.bism, px(50), py(15.5), plateS, { ...mul, feather: [14, 14, 14, 14] }),
    centered(sy, SY.plate, px(49.5), py(66.75), plateS, { ...mul, feather: [18, 18, 18, 18] })
  );
  return out;
}

const sy169Map: Map = { sx: 1, sy: 1, ox: (W169 - sy.cardWidth) / 2, oy: (H169 - cardH(sy)) / 2, k: 1 };
const sy11Map: Map = { sx: 1, sy: 1, ox: (W11 - sy.cardWidth) / 2, oy: (H11 - cardH(sy)) / 2, k: 1 };
const sy916Map: Map = { sx: 1, sy: 1.62, ox: (W916 - sy.cardWidth) / 2, oy: 90, k: 1.15 };

const syukuran: Partial<Record<"1:1" | "9:16" | "16:9", Scene>> = {
  "16:9": {
    bg: SY_BG,
    pieces: syPieces(W169, H169, 0.95, sy169Map, 1),
    layers: fromCard(sy, sy169Map),
  },
  "1:1": {
    bg: SY_BG,
    pieces: syPieces(W11, H11, 0.5, sy11Map, 1),
    layers: fromCard(sy, sy11Map),
  },
  "9:16": {
    bg: SY_BG,
    pieces: syPieces(W916, H916, 0.62, sy916Map, 0.95),
    layers: fromCard(sy, sy916Map),
  },
};

/* --------------------------------------------------------------------- Khitan */
const kh = TEMPLATES["khitan"];
const KH_BG = "#327c7b";
const glow = (cx: number, cy: number, rx: number, ry: number): SceneShape => ({
  type: "glow",
  box: [cx, cy, rx, ry],
  color: "92,152,149",
  width: 0,
});
const KH = {
  top: [0, 0, 100, 41.8] as [number, number, number, number],
  lower: [0, 41.8, 100, 100] as [number, number, number, number],
  arch: [29, 43.2, 71, 85.5] as [number, number, number, number],
  panelL: [5.5, 44, 27, 70.5] as [number, number, number, number],
  panelR: [72.5, 44, 94.5, 70.5] as [number, number, number, number],
  plate: [10, 85.2, 90, 95.8] as [number, number, number, number],
  bism: [32, 10.5, 68, 19.5] as [number, number, number, number],
  flowerL: [0, 15.5, 17.5, 41.5] as [number, number, number, number],
  tro: [74, 0, 100, 46] as [number, number, number, number],
};

const khKey: Partial<ScenePiece> = { mode: "key-light", key: [170, 225] };

/** Barisan tengah (panel tanggal, bingkai foto, panel jam) + plat alamat dengan peta seragam. */
function khRow(m: { s: number; ox: number; oy: number }): ScenePiece[] {
  return [
    put(kh, KH.panelL, m, { feather: [90, 90, 90, 90] }),
    put(kh, KH.panelR, m, { feather: [90, 90, 90, 90] }),
    put(kh, KH.arch, m, { feather: [90, 60, 90, 90] }),
    put(kh, KH.plate, m, { feather: [70, 60, 70, 60] }),
  ];
}

const kh11 = { s: 0.8, ox: 216, oy: -255 };
const kh169 = { s: 1.0, ox: 840, oy: -1055 };

const khMapLayers = (m: { s: number; ox: number; oy: number }, ids: string[], k: number): SceneLayer[] =>
  fromCard(
    kh,
    { sx: m.s, sy: m.s, ox: m.ox, oy: m.oy, k },
    Object.fromEntries(
      kh.layers.filter((l) => !ids.includes(l.id)).map((l) => [l.id, { skip: true } as Over])
    )
  );

const LOWER_IDS = ["bulan", "tgl", "tahun", "pukul", "jam", "wib", "selesai", "nama", "alamat", "keluarga"];

const khitan: Partial<Record<"1:1" | "9:16" | "16:9", Scene>> = {
  "9:16": {
    bg: "#357c7b",
    pieces: [
      put(kh, KH.top, { s: 1, ox: 0, oy: 0 }, { feather: [0, 0, 0, 80] }),
      {
        src: KH.lower,
        dst: [0, 1277 + 785, W916, H916],
        feather: [0, 80, 0, 0],
      },
    ],
    layers: [
      ...fromCard(kh, { sx: 1, sy: 1, ox: 0, oy: 0, k: 1 }, {
        kalimat: { box: [200, 1190, 1960, 1780], k: 1.25 },
        ...Object.fromEntries(LOWER_IDS.map((id) => [id, { dy: 785 }])),
      }),
    ],
  },
  "1:1": {
    bg: KH_BG,
    shapes: [
      glow(1080, 1300, 700, 720),
      glow(470, 1150, 380, 520),
      glow(1690, 1150, 380, 520),
      { type: "cloud", box: [0, 1480, W11, H11], color: "#fff", width: 0 },
    ],
    pieces: [
      corner(kh, KH.tro, "tr", 0.4, W11, H11, { feather: [60, 0, 0, 80] }),
      corner(kh, KH.tro, "tl", 0.4, W11, H11, { feather: [0, 0, 60, 80], flipX: true }),
      centered(kh, KH.bism, 1080, 150, 0.7, khKey),
      ...khRow(kh11),
    ],
    layers: [
      L("judul", [420, 250, 1740, 400], 0.8),
      L("subjudul", [700, 395, 1460, 540], 0.72),
      L("kalimat", [380, 560, 1780, 790], 0.8),
      ...khMapLayers(kh11, LOWER_IDS, 0.8),
    ],
  },
  "16:9": {
    bg: KH_BG,
    shapes: [
      glow(1920, 1000, 700, 820),
      glow(1190, 1000, 420, 560),
      glow(2650, 1000, 420, 560),
      { type: "cloud", box: [0, 1480, W169, H169], color: "#fff", width: 0 },
    ],
    pieces: [
      { ...corner(kh, KH.flowerL, "bl", 0.9, W169, H169, { feather: [0, 80, 80, 0] }), dst: [0, 760, 331, 1474] },
      { ...corner(kh, KH.flowerL, "br", 0.9, W169, H169, { feather: [80, 80, 0, 0], flipX: true }), dst: [3509, 760, 3840, 1474] },
      centered(kh, KH.bism, 530, 250, 0.9, khKey),
      ...khRow(kh169),
    ],
    layers: [
      L("judul", [130, 400, 930, 560]),
      L("subjudul", [130, 560, 930, 780]),
      L("kalimat", [2920, 330, 3560, 980], 0.96),
      ...khMapLayers(kh169, LOWER_IDS, 1.0),
    ],
  },
};

export const SCENES: Record<string, Partial<Record<"1:1" | "9:16" | "16:9", Scene>>> = {
  "ulang-tahun": birthday,
  pernikahan: wedding,
  "syukuran-7-bulan": syukuran,
  khitan,
  ...NEW_SCENES,
};
