// Hanya untuk server. Memastikan yang membuka halaman adalah admin.
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/libs/authOptions";
import { ADMIN_EMAIL } from "@/app/libs/format";

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.email !== ADMIN_EMAIL) {
    redirect("/login");
  }
  return session;
}
