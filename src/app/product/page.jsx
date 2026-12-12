import ProductBrowser from "../components/moleculs/ProductBrowser";
import { getProducts } from "@/app/libs/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Semua Buket – Little Blueming" };

export default async function ProductPage({ searchParams }) {
  const sp = await searchParams;
  const kategori = typeof sp?.kategori === "string" ? sp.kategori : "Semua";
  const { products, error } = await getProducts();

  return (
    <ProductBrowser
      products={products}
      error={error}
      initialCategory={kategori}
    />
  );
}
