"use client";

import Image from "next/image";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import EditProductModal from "../atoms/EditProductModal";
import PasswordForm from "./PasswordForm";
import AddProductForm from "./AddProductForm";
import { CATEGORIES, rp } from "@/app/libs/format";

const LABEL = { Uang: "Buket uang" };

export default function DashboardApp({ name }) {
  const [view, setView] = useState("ringkasan");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("Semua jenis");
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState("");
  const [menu, setMenu] = useState(false);
  const [askLogout, setAskLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const logoutRef = useRef(null);
  const confirmRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (!res.ok) throw new Error("gagal");
      setProducts(await res.json());
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const sync = () => {
      const h = location.hash;
      setView(h === "#katalog" ? "katalog" : h === "#akun" ? "akun" : h === "#tambah" ? "tambah" : "ringkasan");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    const d = confirmRef.current;
    if (!d) return;
    if (toDelete && !d.open) d.showModal();
    if (!toDelete && d.open) d.close();
  }, [toDelete]);

  useEffect(() => {
    const d = logoutRef.current;
    if (!d) return;
    if (askLogout && !d.open) d.showModal();
    if (!askLogout && d.open) d.close();
  }, [askLogout]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => {
    const c = {};
    CATEGORIES.forEach((k) => (c[k] = products.filter((p) => p.category === k).length));
    return c;
  }, [products]);
  const max = Math.max(1, ...Object.values(counts));

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return products.filter(
      (p) =>
        (kind === "Semua jenis" || p.category === kind) &&
        p.name.toLowerCase().includes(s),
    );
  }, [products, q, kind]);

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${toDelete.id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setProducts((l) => l.filter((p) => p.id !== toDelete.id));
        setToast("Buket dihapus.");
      } else {
        setToast(data.error || "Gagal menghapus buket.");
      }
    } catch {
      setToast("Koneksi bermasalah. Buket belum dihapus.");
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  const recent = products.slice(0, 4);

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
          <a href="#ringkasan" aria-current={view === "ringkasan" ? "page" : undefined}>Ringkasan</a>
          <a href="#katalog" aria-current={view === "katalog" ? "page" : undefined}>Katalog</a>
          <a href="#tambah" aria-current={view === "tambah" ? "page" : undefined}>Tambah buket</a>
          <a href="#akun" aria-current={view === "akun" ? "page" : undefined}>Ganti password</a>
          <div className="lb-sp" />
          <Link href="/">Buka toko</Link>
          <button className="lb-lk" type="button" onClick={() => setAskLogout(true)}>
            Keluar
          </button>
        </nav>
      </aside>

      <main className="lb-mn">
        {view === "ringkasan" ? (
          <section>
            <div className="lb-banner">
              <h1>Halo, {name}.</h1>
              <p>
                {loading
                  ? "Memuat katalog…"
                  : loadError
                    ? "Katalog belum bisa dimuat."
                    : `${products.length} buket di katalog.`}
              </p>
              <div className="lb-btns">
                <a className="lb-btn lb-btn--white" href="#tambah">Tambah buket</a>
                <a className="lb-btn lb-btn--line" href="#katalog">Buka katalog</a>
              </div>
            </div>

            <div className="lb-cols">
              <div>
                <h2>Buket per jenis</h2>
                {loading
                  ? CATEGORIES.map((k) => <div className="lb-sk" key={k} style={{ height: 14, margin: "16px 0" }} />)
                  : CATEGORIES.map((k) => (
                      <div className="lb-barrow" key={k}>
                        <span>{LABEL[k] || k}</span>
                        <i><b style={{ width: `${(counts[k] / max) * 100}%` }} /></i>
                        <span>{counts[k]}</span>
                      </div>
                    ))}
              </div>
              <div>
                <h2>Terakhir ditambahkan</h2>
                {loading ? (
                  [0, 1, 2].map((i) => (
                    <div className="lb-recent" key={i}>
                      <div className="lb-sk" style={{ width: 48, height: 48, borderRadius: 12 }} />
                      <div style={{ flex: 1 }}>
                        <div className="lb-sk" style={{ height: 16, width: "60%", marginBottom: 8 }} />
                        <div className="lb-sk" style={{ height: 14, width: "35%" }} />
                      </div>
                    </div>
                  ))
                ) : recent.length === 0 ? (
                  <p className="lb-muted">Belum ada buket. Tambahkan yang pertama lewat tombol di atas.</p>
                ) : (
                  recent.map((p) => (
                    <div className="lb-recent" key={p.id}>
                      <Image src={p.image} alt="" width={48} height={48} />
                      <span><b>{p.name}</b><br /><span className="lb-muted">{rp(p.price)}</span></span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        ) : view === "akun" ? (
          <PasswordForm />
        ) : view === "tambah" ? (
          <AddProductForm
            onAdded={() => {
              load();
              setToast("Buket ditambahkan.");
              location.hash = "#katalog";
            }}
          />
        ) : (
          <section>
            <div className="lb-dhead">
              <h1>Katalog</h1>
              <a className="lb-btn lb-btn--fill" href="#tambah">Tambah buket</a>
            </div>

            <div className="lb-tools">
              <input className="lb-in" type="search" placeholder="Cari nama buket" aria-label="Cari nama buket" value={q} onChange={(e) => setQ(e.target.value)} />
              <select className="lb-sel" aria-label="Filter jenis" value={kind} onChange={(e) => setKind(e.target.value)}>
                <option>Semua jenis</option>
                {CATEGORIES.map((k) => (<option key={k} value={k}>{LABEL[k] || k}</option>))}
              </select>
            </div>

            {loading ? (
              <div role="status" aria-busy="true">
                <span className="lb-sr">Memuat katalog…</span>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div className="lb-row" key={i}>
                    <div className="lb-th lb-sk" />
                    <div className="lb-nm"><div className="lb-sk" style={{ height: 16, width: "70%" }} /></div>
                    <div className="lb-ct"><div className="lb-sk" style={{ height: 14, width: 70 }} /></div>
                    <div className="lb-pr"><div className="lb-sk" style={{ height: 16, width: 90 }} /></div>
                    <div className="lb-ac"><div className="lb-sk" style={{ height: 28, width: 100, borderRadius: 8 }} /></div>
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="lb-state">
                <b>Katalog belum bisa dimuat.</b>
                <button type="button" className="lb-btn lb-btn--out" onClick={load}>Coba lagi</button>
              </div>
            ) : (
              <>
                <div className="lb-rh" aria-hidden="true">
                  <span /><span>Nama</span><span>Jenis</span><span>Harga</span><span />
                </div>
                {filtered.map((p) => (
                  <div className="lb-row" key={p.id}>
                    <div className="lb-th"><Image src={p.image} alt="" fill sizes="48px" /></div>
                    <div className="lb-nm">{p.name}</div>
                    <div className="lb-ct">{LABEL[p.category] || p.category}</div>
                    <div className="lb-pr">{rp(p.price)}</div>
                    <div className="lb-ac">
                      <button type="button" onClick={() => setEditing(p)}>Ubah</button>
                      <button type="button" className="lb-del" onClick={() => setToDelete(p)}>Hapus</button>
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="lb-state">
                    <b>Tidak ada buket yang cocok.</b>
                    Ubah kata pencarian atau filter, atau tambah buket baru.
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </main>

      <EditProductModal isOpen={!!editing} product={editing} onClose={() => setEditing(null)} onSaved={load} />

      <dialog ref={confirmRef} className="lb-dlg" onClose={() => setToDelete(null)} aria-labelledby="del-title">
        <div className="lb-dlg-body">
          <h2 id="del-title">Hapus “{toDelete?.name}”?</h2>
          <p className="lb-muted">Buket ini dihapus dari katalog dan tidak bisa dikembalikan.</p>
          <div className="lb-dlg-act" style={{ marginTop: 20 }}>
            <button type="button" className="lb-btn lb-btn--out" onClick={() => setToDelete(null)} disabled={deleting}>Batal</button>
            <button type="button" className="lb-btn lb-btn--danger" onClick={confirmDelete} disabled={deleting}>
              {deleting ? "Menghapus…" : "Hapus buket"}
            </button>
          </div>
        </div>
      </dialog>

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

      {toast && (
        <div role="status" style={{ position: "fixed", left: "50%", bottom: 24, transform: "translateX(-50%)", zIndex: 60, background: "#131b45", color: "#fff", borderRadius: 999, padding: "12px 22px", boxShadow: "0 12px 30px rgba(19,27,69,.4)", maxWidth: "calc(100% - 24px)" }}>
          {toast}
        </div>
      )}
    </div>
  );
}
