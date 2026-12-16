"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

const NAV = [
  { href: "/dashboard", label: "Ringkasan", active: (p) => p === "/dashboard" },
  { href: "/dashboard/statistik", label: "Statistik", active: (p) => p.startsWith("/dashboard/statistik") },
  { href: "/dashboard/katalog", label: "Katalog", active: (p) => p.startsWith("/dashboard/katalog") },
  { href: "/dashboard/ulasan", label: "Ulasan", active: (p) => p.startsWith("/dashboard/ulasan") },
  { href: "/dashboard/tambah", label: "Tambah buket", active: (p) => p.startsWith("/dashboard/tambah") },
  { href: "/dashboard/akun", label: "Ganti password", active: (p) => p.startsWith("/dashboard/akun") },
];

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [askLogout, setAskLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const logoutRef = useRef(null);

  useEffect(() => {
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    const d = logoutRef.current;
    if (!d) return;
    if (askLogout && !d.open) d.showModal();
    if (!askLogout && d.open) d.close();
  }, [askLogout]);

  return (
    <div className="lb-app">
      <aside className={`lb-sb${menu ? " is-open" : ""}`}>
        <div className="lb-sbtop">
          <div className="lb-logo" role="img" aria-label="Little Blueming">
            <span className="lb-lm" />
            <span className="lb-lw" />
          </div>
          <button
            type="button"
            className="lb-sbburger"
            aria-label={menu ? "Tutup menu" : "Buka menu"}
            aria-expanded={menu}
            aria-controls="dash-menu"
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? "✕" : "☰"}
          </button>
        </div>
        <nav id="dash-menu" className="lb-sbnav" aria-label="Menu dashboard" onClick={() => setMenu(false)}>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={n.active(pathname) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
          <div className="lb-sp" />
          <Link href="/">Buka toko</Link>
          <button className="lb-lk" type="button" onClick={() => setAskLogout(true)}>
            Keluar
          </button>
        </nav>
      </aside>

      <main className="lb-mn">{children}</main>

      <dialog ref={logoutRef} className="lb-dlg" onClose={() => setAskLogout(false)} aria-labelledby="out-title">
        <div className="lb-dlg-body">
          <h2 id="out-title">Keluar dari dashboard?</h2>
          <p className="lb-muted">Kamu perlu masuk lagi dengan email dan password untuk membuka dashboard.</p>
          <div className="lb-dlg-act" style={{ marginTop: 20 }}>
            <button type="button" className="lb-btn lb-btn--out" onClick={() => setAskLogout(false)} disabled={loggingOut}>
              Batal
            </button>
            <button
              type="button"
              className="lb-btn lb-btn--fill"
              disabled={loggingOut}
              onClick={() => {
                setLoggingOut(true);
                signOut({ callbackUrl: "/login" });
              }}
            >
              {loggingOut ? "Keluar…" : "Ya, keluar"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
