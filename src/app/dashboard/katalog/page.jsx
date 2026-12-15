import KatalogView from "../../components/moleculs/KatalogView";
import { requireAdmin } from "@/app/libs/requireAdmin";
import { getProducts } from "@/app/libs/catalog";

export const dynamic = "force-dynamic";

export default async function KatalogPage({ searchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const { products, error } = await getProducts();
  return <KatalogView products={products} error={error} justAdded={sp?.ditambah === "1"} />;
}
