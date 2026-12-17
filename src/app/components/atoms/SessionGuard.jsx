"use client";

import { getSession, signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { ACTIVITY_KEY, IDLE_MS, REFRESH_MS, WARN_MS } from "@/app/libs/session";

const EVENTS = ["pointerdown", "keydown", "wheel", "scroll", "touchstart", "mousemove"];

const readShared = () => {
  try {
    return Number(localStorage.getItem(ACTIVITY_KEY)) || 0;
  } catch {
    return 0;
  }
};
const writeShared = (t) => {
  try {
    localStorage.setItem(ACTIVITY_KEY, String(t));
  } catch {}
};
const clearShared = () => {
  try {
    localStorage.removeItem(ACTIVITY_KEY);
  } catch {}
};

// Menjaga sesi login admin:
//  - selama ada aktivitas, sesi diperpanjang berkala (tanpa batas),
//  - 20 menit tanpa aktivitas -> keluar otomatis, dengan peringatan 1 menit sebelumnya.
// Aktivitas di tab lain ikut dihitung.
export default function SessionGuard() {
  const { status } = useSession();
  const dlg = useRef(null);
  const stayBtn = useRef(null);
  const last = useRef(Date.now());
  const lastWrite = useRef(0);
  const lastRefresh = useRef(Date.now());
  const warning = useRef(false);
  const leaving = useRef(false);
  const [left, setLeft] = useState(Math.round(WARN_MS / 1000));

  function expire() {
    if (leaving.current) return;
    leaving.current = true;
    clearShared();
    signOut({ callbackUrl: "/login?sesi=habis" });
  }

  function touch(force) {
    const now = Date.now();
    last.current = now;
    if (force || now - lastWrite.current > 5000) {
      lastWrite.current = now;
      writeShared(now);
    }
    if (now - lastRefresh.current >= REFRESH_MS) {
      lastRefresh.current = now;
      getSession(); // memperpanjang masa berlaku tanda login di server
    }
  }

  function stay() {
    warning.current = false;
    if (dlg.current?.open) dlg.current.close();
    lastRefresh.current = Date.now();
    touch(true);
    getSession();
  }

  useEffect(() => {
    if (status === "unauthenticated") {
      clearShared();
      return;
    }
    if (status !== "authenticated") return;

    leaving.current = false;
    // Halaman dibuka lagi setelah lama tidak aktif: sesi dianggap sudah berakhir.
    const stored = readShared();
    if (stored && Date.now() - stored >= IDLE_MS) {
      expire();
      return;
    }
    last.current = Date.now();
    touch(true);

    const onActivity = () => {
      if (warning.current) return; // saat peringatan, hanya tombol yang memperpanjang
      touch(false);
    };
    EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true, capture: true }));

    const tick = () => {
      const idle = Date.now() - Math.max(last.current, readShared());
      if (idle >= IDLE_MS) {
        expire();
      } else if (idle >= IDLE_MS - WARN_MS) {
        warning.current = true;
        setLeft(Math.max(1, Math.ceil((IDLE_MS - idle) / 1000)));
        if (dlg.current && !dlg.current.open) {
          dlg.current.showModal();
          stayBtn.current?.focus(); // supaya Enter memperpanjang sesi, bukan keluar
        }
      } else if (warning.current) {
        // Ada aktivitas di tab lain.
        warning.current = false;
        if (dlg.current?.open) dlg.current.close();
      }
    };
    const id = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);

    return () => {
      EVENTS.forEach((e) => window.removeEventListener(e, onActivity, { capture: true }));
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  if (status !== "authenticated") return null;

  return (
    <dialog
      ref={dlg}
      className="lb-dlg"
      aria-labelledby="idle-title"
      onCancel={(e) => {
        e.preventDefault();
        stay();
      }}
    >
      <div className="lb-dlg-body">
        <h2 id="idle-title">Masih di sana?</h2>
        <p className="lb-muted">
          Sesi login akan berakhir dalam <b>{left} detik</b> karena tidak ada aktivitas.
        </p>
        <div className="lb-dlg-act" style={{ marginTop: 20 }}>
          <button type="button" className="lb-btn lb-btn--out" onClick={expire}>
            Keluar sekarang
          </button>
          <button ref={stayBtn} type="button" className="lb-btn lb-btn--fill" onClick={stay}>
            Tetap masuk
          </button>
        </div>
      </div>
    </dialog>
  );
}
