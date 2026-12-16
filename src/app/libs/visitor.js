// Hanya untuk server. ID anonim pengunjung: hash harian IP + browser + kunci rahasia.
// IP tidak disimpan dan hash tidak bisa dibalik.
import crypto from "node:crypto";

export function visitorIdOf(request) {
  const ua = request.headers.get("user-agent") || "";
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "0";
  const day = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  const salt = process.env.NEXTAUTH_SECRET || "little-blueming";
  return crypto.createHash("sha256").update(`review|${day}|${ip}|${ua}|${salt}`).digest("hex").slice(0, 32);
}
