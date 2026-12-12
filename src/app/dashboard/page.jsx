import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/libs/authOptions";
import { ADMIN_EMAIL } from "@/app/libs/format";
import DashboardApp from "../components/moleculs/DashboardApp";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard Admin – Little Blueming" };

export default async function DashboardPage() {
  // Pemeriksaan di server: hanya admin yang boleh membuka halaman ini.
  const session = await getServerSession(authOptions);
  if (!session || session.user?.email !== ADMIN_EMAIL) {
    redirect("/login");
  }
  return <DashboardApp name={session.user?.name || "admin"} />;
}
