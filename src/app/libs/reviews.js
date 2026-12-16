// Hanya untuk server. Mengambil ulasan dari database.
import prisma from "@/app/libs/prisma";

const dateLabel = (d) =>
  new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

export function toPlainReview(r) {
  return {
    id: r.id,
    name: r.name,
    context: r.context,
    message: r.message,
    rating: r.rating,
    status: r.status,
    dateLabel: dateLabel(r.createdAt),
  };
}

// Ulasan yang sudah tampil, untuk halaman utama.
export async function getPublishedReviews(take = 6) {
  try {
    const rows = await prisma.review.findMany({
      where: { status: "published" },
      orderBy: { createdAt: "desc" },
      take,
    });
    return rows.map(toPlainReview);
  } catch (error) {
    console.error("Gagal mengambil ulasan:", error.message);
    return [];
  }
}

// Semua ulasan, untuk dashboard admin.
export async function getAllReviews() {
  try {
    const rows = await prisma.review.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
    return { reviews: rows.map(toPlainReview), error: false };
  } catch (error) {
    console.error("Gagal mengambil semua ulasan:", error.message);
    return { reviews: [], error: true };
  }
}

export async function countPendingReviews() {
  try {
    return await prisma.review.count({ where: { status: "pending" } });
  } catch {
    return 0;
  }
}
