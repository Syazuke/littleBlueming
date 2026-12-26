// Mengisi dua ulasan awal ke database (hanya kalau tabel Review masih kosong).
// Pakai:  npm run seed-reviews
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error(
      "DATABASE_URL tidak ditemukan. Pastikan file .env ada di folder proyek.",
    );
    process.exit(1);
  }
  const total = await prisma.review.count();
  if (total > 0) {
    console.log(
      `Tabel Review sudah berisi ${total} ulasan. Tidak ada yang ditambahkan.`,
    );
    return;
  }
  await prisma.review.createMany({
    data: [
      {
        name: "A*****",
        context: "beli buket untuk wisuda",
        message: "Lucu banget.",
        status: "published",
        visitorId: "seed",
      },
      {
        name: "G***",
        context: "beli buket untuk sempro",
        message: "Lucu.",
        status: "published",
        visitorId: "seed",
      },
    ],
  });
  console.log("2 ulasan awal berhasil ditambahkan dan langsung tampil.");
}

main()
  .catch((e) => {
    console.error("Gagal menambahkan ulasan awal:", e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
