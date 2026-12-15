// Hanya untuk server. Menghitung statistik kunjungan dari tabel PageView.
import prisma from "@/app/libs/prisma";

const WIB = 7 * 60 * 60 * 1000; // zona waktu Indonesia Barat (UTC+7)
const DAY = 24 * 60 * 60 * 1000;

export const dayKey = (d) => new Date(d.getTime() + WIB).toISOString().slice(0, 10);

// Awal hari (00:00 WIB) untuk rentang "days" hari terakhir, termasuk hari ini.
export function rangeStart(days, now = new Date()) {
  const [y, m, d] = dayKey(now).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - (days - 1)) - WIB);
}

const top = (map, n) =>
  [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([name, count]) => ({ name, count }));

// Fungsi murni (tanpa database) supaya mudah diuji.
export function aggregate(rows, days, now = new Date()) {
  const keys = [];
  for (let i = days - 1; i >= 0; i--) keys.push(dayKey(new Date(now.getTime() - i * DAY)));

  const perDay = new Map(keys.map((k) => [k, { views: 0, set: new Set() }]));
  const pages = new Map();
  const devices = new Map();
  const refs = new Map();

  for (const r of rows) {
    const bucket = perDay.get(dayKey(r.createdAt));
    if (!bucket) continue;
    bucket.views++;
    bucket.set.add(r.visitorId);
    pages.set(r.path, (pages.get(r.path) || 0) + 1);
    devices.set(r.device, (devices.get(r.device) || 0) + 1);
    const ref = r.referrer || "(langsung)";
    refs.set(ref, (refs.get(ref) || 0) + 1);
  }

  const series = keys.map((key) => {
    const b = perDay.get(key);
    return { key, views: b.views, visitors: b.set.size };
  });
  // "Pengunjung" dijumlahkan per hari: orang yang sama di hari berbeda dihitung lagi.
  const views = series.reduce((a, s) => a + s.views, 0);
  const visitors = series.reduce((a, s) => a + s.visitors, 0);

  return {
    series,
    views,
    visitors,
    pages: top(pages, 5),
    devices: top(devices, 3),
    refs: top(refs, 5),
  };
}

export async function getStats(days) {
  try {
    const rows = await prisma.pageView.findMany({
      where: { createdAt: { gte: rangeStart(days) } },
      select: { path: true, visitorId: true, device: true, referrer: true, createdAt: true },
      take: 200000,
    });
    return { ...aggregate(rows, days), error: false };
  } catch (error) {
    console.error("Gagal mengambil statistik:", error);
    return { error: true };
  }
}
