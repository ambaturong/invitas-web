import {
  InvitationTemplate,
  TemplateLayer,
  Scene,
  ScenePiece,
  TEMPLATE_FONTS,
  RATIO_SIZES,
  resolveLayerText,
} from "./templates";
import { SCENES } from "./templateScenes";
import type { AspectRatioType } from "./types";

export type RenderRatio = Exclude<AspectRatioType, "all"> | "tile";
const TILE_SIZE: [number, number] = [4, 3];

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadTemplateImage(src: string): Promise<HTMLImageElement> {
  let p = imageCache.get(src);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => {
        imageCache.delete(src);
        reject(new Error(`Gambar template gagal dimuat: ${src}`));
      };
      img.src = src;
    });
    imageCache.set(src, p);
  }
  return p;
}

let fontsPromise: Promise<void> | null = null;

export function loadTemplateFonts(): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) {
    return Promise.resolve();
  }
  if (!fontsPromise) {
    const loads = Object.values(TEMPLATE_FONTS).flatMap((family) => [
      document.fonts.load(`400 40px ${family}`),
      document.fonts.load(`700 40px ${family}`),
    ]);
    fontsPromise = Promise.all(loads)
      .then(() => undefined)
      .catch(() => undefined);
  }
  return fontsPromise;
}

type Ctx = CanvasRenderingContext2D;

function setSpacing(ctx: Ctx, px: number) {
  const c = ctx as Ctx & { letterSpacing?: string };
  if ("letterSpacing" in c) c.letterSpacing = `${px}px`;
}

function wrapLines(ctx: Ctx, text: string, maxW: number, wrap: boolean) {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    if (!wrap) {
      out.push(para);
      continue;
    }
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      out.push("");
      continue;
    }
    let line = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${line} ${words[i]}`;
      if (ctx.measureText(test).width <= maxW) line = test;
      else {
        out.push(line);
        line = words[i];
      }
    }
    out.push(line);
  }
  return out;
}

function fillFor(ctx: Ctx, color: TemplateLayer["color"], top: number, bottom: number) {
  if (typeof color === "string") return color;
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, color[0]);
  g.addColorStop(1, color[1]);
  return g;
}

function drawLayer(
  ctx: Ctx,
  layer: TemplateLayer,
  text: string,
  box: [number, number, number, number],
  basePx: number
) {
  if (!text) return;
  const [bx0, by0, bx1, by1] = box;
  const boxW = bx1 - bx0;
  const boxH = by1 - by0;
  const wrap = layer.wrap !== false;
  const content = layer.upper ? text.toUpperCase() : text;
  const family = TEMPLATE_FONTS[layer.font];
  const lh = layer.lineHeight ?? 1.2;

  let px = basePx;
  let lines: string[] = [];
  for (let scale = 1; scale >= 0.3; scale -= 0.04) {
    px = basePx * scale;
    ctx.font = `${layer.weight ?? 400} ${px}px ${family}`;
    setSpacing(ctx, (layer.spacing ?? 0) * px);
    lines = wrapLines(ctx, content, boxW, wrap);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (widest <= boxW * 1.001 && lines.length * lh * px <= boxH * 1.06) break;
  }

  const total = lines.length * lh * px;
  const startY = (by0 + by1) / 2 - total / 2 + (lh * px) / 2;
  const align = layer.align ?? "center";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  const ax = align === "left" ? bx0 : align === "right" ? bx1 : (bx0 + bx1) / 2;
  ctx.fillStyle = fillFor(ctx, layer.color, startY - total / 2, startY + total / 2);
  lines.forEach((line, i) => {
    // letterSpacing menambah ruang di akhir baris; geser agar tetap tampak di tengah
    const extra = (layer.spacing ?? 0) * px;
    const dx = align === "center" ? extra / 2 : 0;
    ctx.fillText(line, ax + dx, startY + i * lh * px);
  });
  setSpacing(ctx, 0);
}

const pieceCache = new Map<string, HTMLCanvasElement>();

function buildPiece(
  img: HTMLImageElement,
  piece: ScenePiece,
  f: number
): HTMLCanvasElement {
  const [sx0, sy0, sx1, sy1] = piece.src;
  const srcX = (sx0 / 100) * img.width;
  const srcY = (sy0 / 100) * img.height;
  const srcW = ((sx1 - sx0) / 100) * img.width;
  const srcH = ((sy1 - sy0) / 100) * img.height;
  const dw = Math.max(2, Math.round((piece.dst[2] - piece.dst[0]) * f));
  const dh = Math.max(2, Math.round((piece.dst[3] - piece.dst[1]) * f));
  const c = document.createElement("canvas");
  c.width = dw;
  c.height = dh;
  const g = c.getContext("2d");
  if (!g) return c;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  if (piece.flipX) {
    g.translate(dw, 0);
    g.scale(-1, 1);
  }
  g.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, dw, dh);
  if (piece.flipX) g.setTransform(1, 0, 0, 1, 0, 0);

  if (piece.mode === "multiply") {
    // samakan warna kertas kartu dengan putih murni agar tepi potongan tidak terlihat
    const d = g.getImageData(0, 0, dw, dh);
    const p = d.data;
    const [pr, pg, pb] = piece.paper ?? [249, 250, 252];
    for (let i = 0; i < p.length; i += 4) {
      p[i] = Math.min(255, (p[i] * 255) / pr);
      p[i + 1] = Math.min(255, (p[i + 1] * 255) / pg);
      p[i + 2] = Math.min(255, (p[i + 2] * 255) / pb);
    }
    g.putImageData(d, 0, 0);
  }

  const needKey = piece.mode === "key-light" || piece.mode === "key-dark";
  const fe = piece.feather;
  if (needKey || fe) {
    const data = g.getImageData(0, 0, dw, dh);
    const px = data.data;
    const [lo, hi] = piece.key ?? (piece.mode === "key-dark" ? [190, 238] : [90, 150]);
    const fl = fe ? fe[0] * f : 0;
    const ft = fe ? fe[1] * f : 0;
    const fr = fe ? fe[2] * f : 0;
    const fb = fe ? fe[3] * f : 0;
    const ramp = (d: number, len: number) =>
      len <= 0 ? 1 : d >= len ? 1 : Math.max(0, d / len);
    for (let y = 0; y < dh; y++) {
      const ay = Math.min(ramp(y + 0.5, ft), ramp(dh - y - 0.5, fb));
      for (let x = 0; x < dw; x++) {
        const i = (y * dw + x) * 4;
        let a = 1;
        if (needKey) {
          const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
          a =
            piece.mode === "key-dark"
              ? Math.min(1, Math.max(0, (hi - lum) / (hi - lo)))
              : Math.min(1, Math.max(0, (lum - lo) / (hi - lo)));
        }
        if (fe) {
          const ax = Math.min(ramp(x + 0.5, fl), ramp(dw - x - 0.5, fr));
          const m = Math.min(ax, ay);
          a *= m * m * (3 - 2 * m);
        }
        px[i + 3] = Math.round(px[i + 3] * a);
      }
    }
    g.putImageData(data, 0, 0);
  }
  return c;
}

function paintBackground(ctx: Ctx, bg: Scene["bg"], W: number, H: number) {
  if (typeof bg === "string") {
    ctx.fillStyle = bg;
  } else if ("radial" in bg) {
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2);
    g.addColorStop(0, bg.radial[0]);
    g.addColorStop(1, bg.radial[1]);
    ctx.fillStyle = g;
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    for (const [at, col] of bg.linear) g.addColorStop(at, col);
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, W, H);
}

/** Awan lembut dibuat dari lingkaran bergradasi, selalu sama setiap digambar. */
function paintClouds(ctx: Ctx, [x0, y0, x1, y1]: [number, number, number, number]) {
  const w = x1 - x0;
  const h = y1 - y0;
  const n = Math.max(8, Math.round(w / (h * 0.28)));
  ctx.save();
  const floor = ctx.createLinearGradient(0, y0 + h * 0.45, 0, y1);
  floor.addColorStop(0, "rgba(250,252,253,0)");
  floor.addColorStop(0.35, "rgba(250,252,253,0.96)");
  floor.addColorStop(1, "rgba(246,250,252,1)");
  ctx.fillStyle = floor;
  ctx.fillRect(x0, y0 + h * 0.45, w, h * 0.55);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const wob = Math.sin(i * 12.9898) * 0.5 + 0.5;
    const r = h * (0.22 + 0.18 * wob);
    const cx = x0 + t * w + Math.sin(i * 4.1) * r * 0.25;
    const cy = y0 + h * (0.5 + 0.12 * Math.sin(i * 2.3)) + r * 0.2;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, "rgba(255,255,255,0.97)");
    g.addColorStop(0.55, "rgba(250,253,254,0.85)");
    g.addColorStop(1, "rgba(250,253,254,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawScene(
  ctx: Ctx,
  scene: Scene,
  template: InvitationTemplate,
  ratio: string,
  img: HTMLImageElement,
  imgSrc: string,
  values: Record<string, string>,
  guestName: string | undefined,
  W: number,
  H: number,
  refW: number
) {
  const f = W / refW;
  paintBackground(ctx, scene.bg, W, H);

  for (const sh of scene.shapes ?? []) {
    if (sh.type === "glow") {
      // box = [pusat x, pusat y, radius x, radius y]; color = "r,g,b"
      const [gx, gy, rx, ry] = sh.box.map((n) => n * f);
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(${sh.color},0.95)`);
      g.addColorStop(1, `rgba(${sh.color},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
      ctx.restore();
      continue;
    }
    if (sh.type === "cloud") {
      paintClouds(ctx, sh.box.map((n) => n * f) as [number, number, number, number]);
      continue;
    }
    if (sh.fill) {
      ctx.fillStyle = sh.color;
      const [a, b, c, d] = sh.box.map((n) => n * f);
      ctx.fillRect(a, b, c - a, d - b);
      continue;
    }
    ctx.strokeStyle = sh.color;
    ctx.lineWidth = Math.max(1, sh.width * f);
    ctx.lineCap = "butt";
    const [x0, y0, x1, y1] = sh.box.map((n) => n * f);
    if (sh.type === "rect") ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    else {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }

  scene.pieces.forEach((piece, i) => {
    const ck = `${template.key}|${ratio}|${W}|${i}|${imgSrc}`;
    let c = pieceCache.get(ck);
    if (!c) {
      if (pieceCache.size > 48) pieceCache.clear();
      c = buildPiece(img, piece, f);
      pieceCache.set(ck, c);
    }
    ctx.save();
    ctx.globalCompositeOperation = piece.mode === "multiply" ? "multiply" : "source-over";
    ctx.drawImage(c, piece.dst[0] * f, piece.dst[1] * f);
    ctx.restore();
  });

  const merged: Record<string, string> = { ...values, __tamu: guestName || "" };
  for (const ov of scene.layers) {
    const base = template.layers.find((l) => l.id === ov.id);
    const layer = { ...(base ?? {}), ...ov } as TemplateLayer;
    if (layer.guest && !guestName) continue;
    const box = ov.box.map((n) => n * f) as [number, number, number, number];
    const basePx = (layer.size / 100) * template.cardWidth * (ov.k ?? 1) * f;
    drawLayer(ctx, layer, resolveLayerText(layer, merged), box, basePx);
  }
}

export interface RenderOptions {
  template: InvitationTemplate;
  values: Record<string, string>;
  guestName?: string;
  ratio: RenderRatio;
  /** lebar kanvas dalam piksel; tinggi mengikuti rasio */
  width: number;
}

export async function renderTemplate(
  canvas: HTMLCanvasElement,
  opts: RenderOptions
): Promise<void> {
  const { template, values, guestName, ratio, width } = opts;
  const [rw, rh] = ratio === "tile" ? TILE_SIZE : RATIO_SIZES[ratio];
  const W = Math.round(width);
  const H = Math.round((width * rh) / rw);
  const [img] = await Promise.all([
    loadTemplateImage(width > 1500 ? template.image : template.imageSd),
    loadTemplateFonts(),
  ]);
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const sceneRatio = ratio === "tile" ? null : ratio;
  const scene = sceneRatio ? SCENES[template.key]?.[sceneRatio] : undefined;
  if (scene && sceneRatio) {
    drawScene(
      ctx,
      scene,
      template,
      ratio,
      img,
      width > 1500 ? template.image : template.imageSd,
      values,
      guestName,
      W,
      H,
      RATIO_SIZES[sceneRatio][0]
    );
    return;
  }

  // Latar: gambar kartu yang sama, diperbesar dan diburamkan (tanpa ctx.filter agar jalan di Safari)
  const sw = Math.max(16, Math.round(W / 28));
  const sh = Math.max(16, Math.round(H / 28));
  const small = document.createElement("canvas");
  small.width = sw;
  small.height = sh;
  const sctx = small.getContext("2d");
  if (sctx) {
    sctx.imageSmoothingQuality = "high";
    const k = Math.max(sw / img.width, sh / img.height);
    const dw = img.width * k;
    const dh = img.height * k;
    sctx.drawImage(img, (sw - dw) / 2, (sh - dh) / 2, dw, dh);
    ctx.drawImage(small, 0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(0, 0, W, H);
  }

  // Kartu: dipasang utuh di tengah
  const cr = template.cardRatio;
  let cw: number;
  let ch: number;
  if (W / H > cr) {
    ch = H;
    cw = H * cr;
  } else {
    cw = W;
    ch = W / cr;
  }
  const cx = (W - cw) / 2;
  const cy = (H - ch) / 2;
  ctx.drawImage(img, cx, cy, cw, ch);

  const merged: Record<string, string> = { ...values, __tamu: guestName || "" };
  for (const layer of template.layers) {
    if (layer.guest && !guestName) continue;
    const [x0, y0, x1, y1] = layer.box;
    drawLayer(
      ctx,
      layer,
      resolveLayerText(layer, merged),
      [cx + (x0 / 100) * cw, cy + (y0 / 100) * ch, cx + (x1 / 100) * cw, cy + (y1 / 100) * ch],
      (layer.size / 100) * cw
    );
  }
}

export async function exportTemplatePng(
  opts: Omit<RenderOptions, "width">
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const [rw] = opts.ratio === "tile" ? TILE_SIZE : RATIO_SIZES[opts.ratio];
  await renderTemplate(canvas, { ...opts, width: rw });
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Gagal membuat PNG"))),
      "image/png"
    )
  );
}
