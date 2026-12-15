import PasswordForm from "../../components/moleculs/PasswordForm";
import { requireAdmin } from "@/app/libs/requireAdmin";

export const dynamic = "force-dynamic";

export default async function AkunPage() {
  await requireAdmin();
  return <PasswordForm />;
}
