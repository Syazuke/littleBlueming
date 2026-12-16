import DashRingkasan from "../components/moleculs/DashRingkasan";
import HashRedirect from "../components/atoms/HashRedirect";
import { requireAdmin } from "@/app/libs/requireAdmin";
import { getProducts } from "@/app/libs/catalog";
import { countPendingReviews } from "@/app/libs/reviews";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireAdmin();
  const { products, error } = await getProducts();
  const pendingReviews = await countPendingReviews();
  return (
    <>
      <HashRedirect />
      <DashRingkasan name={session.user?.name || "admin"} products={products} error={error} pendingReviews={pendingReviews} />
    </>
  );
}
