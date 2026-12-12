// Hanya untuk server (memakai Prisma). Jangan di-import dari komponen "use client".
import prisma from "@/app/libs/prisma";

export function toPlain(p) {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    image: p.image,
    category: p.category,
  };
}

export async function getProducts(take) {
  try {
    const rows = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      ...(take ? { take } : {}),
    });
    return { products: rows.map(toPlain), error: false };
  } catch (error) {
    console.error("Gagal mengambil produk:", error);
    return { products: [], error: true };
  }
}
