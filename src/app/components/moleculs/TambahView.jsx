"use client";

import { useRouter } from "next/navigation";
import AddProductForm from "./AddProductForm";

export default function TambahView() {
  const router = useRouter();
  return <AddProductForm onAdded={() => router.push("/dashboard/katalog?ditambah=1")} />;
}
