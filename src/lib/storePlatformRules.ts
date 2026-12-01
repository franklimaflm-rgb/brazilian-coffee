import { z } from "zod";
import type { DayHours } from "./storeSettings";

export const DEFAULT_BRAND_COLOR = "#7c4a2d";
export const storeSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do café.").max(80),
  slug: z.string().regex(/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/, "Use um link de 3 a 40 letras, números ou hífens."),
  whatsapp: z.string().trim().max(30), address: z.string().trim().max(200),
  color: z.string().regex(/^#[a-fA-F0-9]{6}$/), description: z.string().trim().max(500),
});
export const productSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do produto.").max(100),
  description: z.string().trim().max(500), price: z.coerce.number().positive("Preço inválido.").max(1000),
  image_url: z.union([z.string().url(), z.literal("")]),
});
export const storeOpenAt = (hours: DayHours[], timezone: string, at = new Date()) => {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(at);
  const get = (k: string) => p.find((v) => v.type === k)?.value ?? "";
  const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
  const d = hours[day]; const time = `${get("hour")}:${get("minute")}`;
  return !!d?.open && time >= d.from && time < d.to;
};
// Only brand variables change; all other shop colors retain the design-system theme.
export const brandTokens = (hex: string) => {
  const match = /^#([a-fA-F0-9]{6})$/.exec(hex);
  const color = match ? hex : DEFAULT_BRAND_COLOR;
  const r = parseInt(color.slice(1,3),16)/255, g = parseInt(color.slice(3,5),16)/255, b = parseInt(color.slice(5,7),16)/255;
  const max = Math.max(r,g,b), min = Math.min(r,g,b), diff = max-min, l = (max+min)/2;
  const s = diff === 0 ? 0 : diff/(1-Math.abs(2*l-1));
  let h = 0;
  if (diff) h = max === r ? ((g-b)/diff)%6 : max === g ? (b-r)/diff+2 : (r-g)/diff+4;
  h = (h*60+360)%360;
  const luminance = [r,g,b].map(v => v <= 0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4);
  const lum = luminance[0]*0.2126+luminance[1]*0.7152+luminance[2]*0.0722;
  return { "--store-brand": `${h} ${s*100}% ${l*100}%`, "--store-brand-foreground": lum > 0.179 ? "0 0% 0%" : "0 0% 100%" };
};
