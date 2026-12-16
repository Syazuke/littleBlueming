import UlasanView from "../../components/moleculs/UlasanView";
import { requireAdmin } from "@/app/libs/requireAdmin";
import { getAllReviews } from "@/app/libs/reviews";

export const dynamic = "force-dynamic";

export default async function UlasanPage({ searchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const { reviews, error } = await getAllReviews();
  return <UlasanView reviews={reviews} error={error} initialFilter={typeof sp?.filter === "string" ? sp.filter : "semua"} />;
}
