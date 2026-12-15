import { NextResponse } from "next/server";
import crypto from "node:crypto";
import prisma from "@/app/libs/prisma";
import { dayKey } from "@/app/libs/stats";

export const dynamic = "force-dynamic";

// Hanya halaman publik yang dihitung.
const TRACKED = new Set(["/", "/product"]);
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|monitor|uptime|pingdom|curl|wget|python|axios|node-fetch/i;
const SAME_VISIT_MS = 30 * 60 * 1000; // buka halaman sama dalam 30 menit = 1 kunjungan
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

    const since = new Date(Date.now() - SAME_VISIT_MS);
    const recent = await prisma.pageView.findFirst({
      where: { visitorId, path, createdAt: { gt: since } },
      select: { id: true },
    });
    if (recent) return done();

    await prisma.pageView.create({
      data: {
        path,
        visitorId,
        device: deviceOf(ua),
        referrer: referrerOf(String(body?.referrer || ""), request.headers.get("host")),
      },
    });

    // Sesekali bersihkan data yang lebih lama dari 90 hari.
    if (Math.random() < 0.02) {
      await prisma.pageView.deleteMany({
        where: { createdAt: { lt: new Date(Date.now() - KEEP_DAYS * 86400000) } },
      });
    }
  } catch (error) {
    console.error("Gagal mencatat kunjungan:", error.message);
  }
  return done();
}
