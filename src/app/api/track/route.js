import { NextResponse } from "next/server";
import crypto from "node:crypto";
import prisma from "@/app/libs/prisma";
import { dayKey } from "@/app/libs/stats";

export const dynamic = "force-dynamic";

// Hanya halaman publik yang dihitung.
const TRACKED = new Set(["/", "/product"]);
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|monitor|uptime|pingdom|curl|wget|python|axios|node-fetch/i;
const SAME_VISIT_MS = 30 * 60 * 1000; // buka halaman sama dalam 30 menit = 1 kunjungan
const SAME_CLICK_MS = 5 * 60 * 1000; // klik tombol yang sama dalam 5 menit = 1 klik
const KEEP_DAYS = 90;

function deviceOf(ua) {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android/i.test(ua)) return "mobile";
  return "desktop";
}

function referrerOf(raw, host) {
  if (!raw) return null;
  try {
    const h = new URL(raw).hostname.replace(/^www\./, "");
    if (!h || h === (host || "").split(":")[0].replace(/^www\./, "")) return null;
    return h.slice(0, 100);
  } catch {
    return null;
  }
}

// Nama buket diambil dari pesan WhatsApp yang sudah terisi otomatis di tombol.
function waLabelOf(href) {
  try {
    const u = new URL(href);
    if (u.hostname !== "wa.me") return null;
    const text = (u.searchParams.get("text") || "").trim();
    const m = text.match(/pesan buket (.+)$/i);
    if (m && m[1].trim()) return m[1].trim().slice(0, 80);
    if (/konsultasi/i.test(text)) return "Konsultasi buket custom";
    return "Pesan umum";
  } catch {
    return null;
  }
}

export async function POST(request) {
  const done = () => new NextResponse(null, { status: 204 });
  try {
    const ua = request.headers.get("user-agent") || "";
    if (!ua || BOT.test(ua)) return done();

    let body = {};
    try {
      body = await request.json();
    } catch {}
    const path = String(body?.path || "").split("?")[0].split("#")[0];
    if (!TRACKED.has(path)) return done();

    // ID pengunjung anonim: hash harian dari IP + browser + kunci rahasia.
    // IP tidak disimpan, hash tidak bisa dibalik, dan berganti setiap hari.
    const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "0";
    const salt = process.env.NEXTAUTH_SECRET || "little-blueming";
    const visitorId = crypto
      .createHash("sha256")
      .update(`${dayKey(new Date())}|${ip}|${ua}|${salt}`)
      .digest("hex")
      .slice(0, 32);
    const device = deviceOf(ua);

    if (body?.type === "wa") {
      const label = waLabelOf(String(body?.href || ""));
      if (!label) return done();
      const recentClick = await prisma.waClick.findFirst({
        where: { visitorId, label, createdAt: { gt: new Date(Date.now() - SAME_CLICK_MS) } },
        select: { id: true },
      });
      if (!recentClick) {
        await prisma.waClick.create({ data: { path, visitorId, label, device } });
      }
    } else {
      const recent = await prisma.pageView.findFirst({
        where: { visitorId, path, createdAt: { gt: new Date(Date.now() - SAME_VISIT_MS) } },
        select: { id: true },
      });
      if (!recent) {
        await prisma.pageView.create({
          data: {
            path,
            visitorId,
            device,
            referrer: referrerOf(String(body?.referrer || ""), request.headers.get("host")),
          },
        });
      }
    }

    // Sesekali bersihkan data yang lebih lama dari 90 hari.
    if (Math.random() < 0.02) {
      const old = { createdAt: { lt: new Date(Date.now() - KEEP_DAYS * 86400000) } };
      await prisma.pageView.deleteMany({ where: old });
      await prisma.waClick.deleteMany({ where: old });
    }
  } catch (error) {
    console.error("Gagal mencatat:", error.message);
  }
  return done();
}
