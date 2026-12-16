"use client";

import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { ADMIN_EMAIL } from "@/app/libs/format";

const TRACKED = ["/", "/product"];
let referrerSent = false; // perujuk hanya relevan untuk halaman pertama yang dibuka

function send(payload) {
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    } else {
      fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
    }
  } catch {}
}

// Mencatat kunjungan dan klik tombol WhatsApp secara anonim di halaman publik.
// Tidak mencatat admin dan pengunjung yang mengaktifkan "Do Not Track".
export default function PageTracker() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const email = session?.user?.email;
  const allowed = useRef(false);
  const pathRef = useRef(pathname);

  const skip = () =>
    status === "loading" ||
    email === ADMIN_EMAIL ||
    navigator.doNotTrack === "1" ||
    window.doNotTrack === "1";

  pathRef.current = pathname;
  allowed.current = typeof navigator !== "undefined" && !skip() && TRACKED.includes(pathname);

  // Kunjungan halaman
  useEffect(() => {
    if (!allowed.current) return;
    send({ path: pathname, referrer: referrerSent ? "" : document.referrer || "" });
    referrerSent = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, status, email]);

  // Klik tombol yang menuju WhatsApp
  useEffect(() => {
    function onClick(e) {
      if (!allowed.current) return;
      const a = e.target.closest?.("a[href]");
      if (!a || !a.href.startsWith("https://wa.me/")) return;
      send({ type: "wa", path: pathRef.current, href: a.href });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
