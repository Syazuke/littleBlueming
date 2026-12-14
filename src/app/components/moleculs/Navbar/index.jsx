"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { ADMIN_EMAIL, waLink } from "@/app/libs/format";

const HOME_LINKS = [
  { label: "Katalog", href: "#katalog" },
  { label: "Custom buket", href: "#custom" },
  { label: "Cara pesan", href: "#cara-pesan" },
  { label: "Tentang kami", href: "#tentang" },
];
const PRODUCT_LINKS = [
  { label: "Produk", href: "#produk" },
  { label: "Tentang kami", href: "#tentang" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = session?.user?.email === ADMIN_EMAIL;
  const isHome = pathname === "/";
  const isProduct = pathname === "/product";
  const links = isHome ? HOME_LINKS : isProduct ? PRODUCT_LINKS : [];
  // Halaman tanpa hero gradient memakai pill solid sejak awal.
  const solid = !isHome && !isProduct;
  const defaultActive = isProduct ? "#produk" : null;

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(defaultActive);
  const hold = useRef(0);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 60);
      if (Date.now() < hold.current) return;
      const vh = window.innerHeight;
      let cur = defaultActive;
      for (const l of links) {
        const el = document.querySelector(l.href);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const on =
          el.tagName === "FOOTER"
            ? r.top < vh * 0.65
            : r.top <= 200 && r.bottom > 200;
        if (on) cur = l.href;
      }
      setActive(cur);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const cls = [
    "lb-nav",
    scrolled || solid ? "is-scrolled" : "",
    solid ? "lb-nav--solid" : "",
    open ? "is-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav className={cls} aria-label="Menu utama">
      <Link className="lb-logo" href="/" aria-label="Little Blueming, ke beranda">
        <span className="lb-lm" />
        <span className="lb-lw" />
      </Link>

      {links.length > 0 && (
        <div className="lb-links">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={active === l.href ? "location" : undefined}
              onClick={() => {
                hold.current = Date.now() + 900;
                setActive(l.href);
                setOpen(false);
              }}
            >
              {l.label}
            </a>
          ))}
        </div>
      )}

      {isAdmin ? (
        <Link className="lb-btn lb-nav-cta" href="/dashboard">
          Dashboard
        </Link>
      ) : (
        <a
          className="lb-btn lb-nav-cta"
          href={waLink("Halo Little Blueming, saya mau pesan buket")}
          target="_blank"
          rel="noopener noreferrer"
        >
          Pesan
        </a>
      )}
      {links.length > 0 && (
        <button
          type="button"
          className="lb-burger"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "✕" : "☰"}
        </button>
      )}
    </nav>
  );
}
