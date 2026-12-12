import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import { join } from "path";
import { existsSync } from "fs";
import type { Lang } from "./config";
import { t, applyVars } from "./config";

type CardInput = {
  name: string;
  avatarUrl: string;
  count: number;
  server: string;
  title: string;
  subtitle: string;
  background: string;
  lang: Lang;
};

const W = 1000;
const H = 360;

function pickFont(): string {
  const dir = join(import.meta.dir, "..", "assets", "fonts");
  const candidates = ["font.ttf", "font.otf", "Inter.ttf", "Poppins-Bold.ttf"];
  for (const name of candidates) {
    const full = join(dir, name);
    if (existsSync(full)) {
      try {
        GlobalFonts.registerFromPath(full, "cardfont");
        return "cardfont";
      } catch {
        return "sans-serif";
      }
    }
  }
  return "sans-serif";
}

const fontFamily = pickFont();

async function loadBackground(name: string) {
  if (name.startsWith("http://") || name.startsWith("https://")) {
    return loadImage(name);
  }
  const local = join(import.meta.dir, "..", "assets", "backgrounds", name);
  if (existsSync(local)) return loadImage(local);
  const fallback = join(import.meta.dir, "..", "assets", "backgrounds", "default.png");
  if (existsSync(fallback)) return loadImage(fallback);
  return null;
}

function roundRect(ctx: any, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function buildCard(input: CardInput): Promise<Buffer> {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  const bg = await loadBackground(input.background).catch(() => null);
  if (bg) {
    const scale = Math.max(W / bg.width, H / bg.height);
    const sw = bg.width * scale;
    const sh = bg.height * scale;
    ctx.drawImage(bg, (W - sw) / 2, (H - sh) / 2, sw, sh);
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#1a1a2e");
    g.addColorStop(1, "#16213e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(0, 0, W, H);

  roundRect(ctx, 40, 40, W - 80, H - 80, 24);
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.fill();

  const avatarSize = 160;
  const ax = W / 2;
  const ay = 120;

  ctx.save();
  ctx.beginPath();
  ctx.arc(ax, ay, avatarSize / 2 + 6, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();

  try {
    const avatar = await loadImage(input.avatarUrl);
    ctx.save();
    ctx.beginPath();
    ctx.arc(ax, ay, avatarSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, ax - avatarSize / 2, ay - avatarSize / 2, avatarSize, avatarSize);
    ctx.restore();
  } catch {
    ctx.save();
    ctx.beginPath();
    ctx.arc(ax, ay, avatarSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = "#5865f2";
    ctx.fill();
    ctx.restore();
  }

  const vars = { user: input.name, server: input.server, count: input.count };

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";

  ctx.font = `bold 52px ${fontFamily}`;
  ctx.fillText(fitText(ctx, applyVars(input.title, vars), W - 160), ax, 255);

  ctx.font = `28px ${fontFamily}`;
  ctx.fillStyle = "#e5e5e5";
  const sub = applyVars(input.subtitle, vars);
  ctx.fillText(fitText(ctx, sub || t(input.lang, "cardSubtitle", { count: input.count }), W - 160), ax, 295);

  ctx.font = `22px ${fontFamily}`;
  ctx.fillStyle = "#bdbdbd";
  ctx.fillText(fitText(ctx, input.name, W - 160), ax, 330);

  return canvas.toBuffer("image/png");
}

function fitText(ctx: any, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 0 && ctx.measureText(out + "...").width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + "...";
}
