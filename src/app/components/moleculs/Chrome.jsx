"use client";

import { usePathname } from "next/navigation";

// Menyembunyikan navbar, footer, dan tombol melayang di halaman tertentu.
// Dipisah supaya hooks di komponen lain tidak dipanggil setelah "return null".
const HIDDEN = ["/login", "/dashboard", "/forgot-password", "/reset-password"];

export function Chrome({ children }) {
  const pathname = usePathname();
  if (HIDDEN.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return null;
  }
  return children;
}
