"use client";

import { SessionProvider } from "next-auth/react";

// WAJIB pakai kurung kurawal {} di sekeliling children
export default function AuthProvider({ children }) {
  // Perpanjangan sesi diatur oleh SessionGuard (berdasarkan aktivitas), bukan oleh fokus jendela.
  return <SessionProvider refetchOnWindowFocus={false}>{children}</SessionProvider>;
}
