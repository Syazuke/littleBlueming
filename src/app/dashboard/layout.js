import DashboardShell from "../components/moleculs/DashboardShell";
import { requireAdmin } from "@/app/libs/requireAdmin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard Admin – Little Blueming" };

export default async function DashboardLayout({ children }) {
  await requireAdmin();
  return <DashboardShell>{children}</DashboardShell>;
}
