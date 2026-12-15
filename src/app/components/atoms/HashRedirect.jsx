"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Mengalihkan alamat lama (/dashboard#katalog dst.) ke alamat baru.
// Bagian "#..." hanya terbaca di browser, jadi pengalihannya dilakukan di sini.
const MAP = {
  "#katalog": "/dashboard/katalog",
  "#tambah": "/dashboard/tambah",
  "#akun": "/dashboard/akun",
};

export default function HashRedirect() {
  const router = useRouter();
  useEffect(() => {
    const to = MAP[window.location.hash];
    if (to) router.replace(to);
  }, [router]);
  return null;
}
