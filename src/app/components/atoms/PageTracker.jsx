"use client";

import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { ADMIN_EMAIL } from "@/app/libs/format";

const TRACKED = ["/", "/product"];
let referrerSent = false; // perujuk hanya relevan untuk halaman pertama yang dibuka

// Mencatat kunjungan anonim ke halaman publik. Tidak mencatat admin dan
// pengunjung yang mengaktifkan "Do Not Track".
export default function PageTracker() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const email = session?.user?.email;

  useEffect(() => {
    if (status === "loading") return;
    if (!TRACKED.includes(pathname)) return;
    if (email === ADMIN_EMAIL) return;
    if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;

    const body = JSON.stringify({
      path: pathname,
      referrer: referrerSent ? "" : document.referrer || "",
    });
    referrerSent = true;
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
      } else {
        fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
      }
    } catch {}
  }, [pathname, status, email]);

  return null;
}
