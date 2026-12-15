import TambahView from "../../components/moleculs/TambahView";
import { requireAdmin } from "@/app/libs/requireAdmin";

export const dynamic = "force-dynamic";

export default async function TambahPage() {
  await requireAdmin();
  return <TambahView />;
}
