import DashStatistik from "../../components/moleculs/DashStatistik";
import { requireAdmin } from "@/app/libs/requireAdmin";
import { getStats } from "@/app/libs/stats";

export const dynamic = "force-dynamic";

export default async function StatistikPage({ searchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const days = [1, 7, 30].includes(Number(sp?.rentang)) ? Number(sp.rentang) : 7;
  const stats = await getStats(days);
  return <DashStatistik stats={stats} days={days} />;
}
