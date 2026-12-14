"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

// Garis kemajuan di atas layar saat pindah halaman.
// Mulai saat tautan internal diklik (atau event "lb:navstart"), selesai saat alamat halaman berganti.
export default function RouteProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const key = `${pathname}?${search?.toString() ?? ""}`;

  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const trickle = useRef(null);
  const safety = useRef(null);
  const hideTimer = useRef(null);
  const active = useRef(false);

  const clearTimers = () => {
    clearInterval(trickle.current);
    clearTimeout(safety.current);
    clearTimeout(hideTimer.current);
  };

  const finish = useCallback(() => {
    if (!active.current) return;
    active.current = false;
    clearTimers();
    setWidth(100);
    hideTimer.current = setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 300);
  }, []);

  const start = useCallback(() => {
    if (active.current) return;
    active.current = true;
    clearTimers();
    setVisible(true);
    setWidth(8);
    trickle.current = setInterval(() => {
      setWidth((w) => (w < 90 ? w + (90 - w) * 0.12 : w));
    }, 250);
    // Pengaman: jangan menggantung kalau klik ternyata tidak pindah halaman.
    safety.current = setTimeout(finish, 8000);
  }, [finish]);

  // Selesai ketika halaman tujuan sudah tampil.
  useEffect(() => {
    finish();
  }, [key, finish]);

  useEffect(() => {
    function onClick(e) {
      if (e.defaultPrevented && e.button !== 0) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      let url;
      try {
        url = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;
      // Pindah ke bagian lain di halaman yang sama tidak perlu loading.
      if (url.pathname === location.pathname && url.search === location.search) return;
      start();
    }
    document.addEventListener("click", onClick, true);
    window.addEventListener("lb:navstart", start);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("lb:navstart", start);
      clearTimers();
    };
  }, [start]);

  return (
    <div
      className="lb-progress"
      aria-hidden="true"
      style={{ width: `${width}%`, opacity: visible ? 1 : 0 }}
    />
  );
}
