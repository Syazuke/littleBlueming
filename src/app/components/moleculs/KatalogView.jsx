"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import EditProductModal from "../atoms/EditProductModal";
import { CATEGORIES, rp } from "@/app/libs/format";

const LABEL = { Uang: "Buket uang" };

export default function KatalogView({ products, error, justAdded }) {
  const router = useRouter();
  const [items, setItems] = useState(products);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("Semua jenis");
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState("");
  const confirmRef = useRef(null);

  // Ikuti data terbaru dari server setelah ubah / tambah / refresh.
  useEffect(() => {
    setItems(products);
  }, [products]);

  useEffect(() => {
    if (justAdded) {
      setToast("Buket ditambahkan.");
      // Bersihkan ?ditambah=1 dari alamat tanpa memuat ulang halaman.
      window.history.replaceState(null, "", "/dashboard/katalog");
    }
  }, [justAdded]);

  useEffect(() => {
    const d = confirmRef.current;
    if (!d) return;
    if (toDelete && !d.open) d.showModal();
    if (!toDelete && d.open) d.close();
  }, [toDelete]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter(
      (p) => (kind === "Semua jenis" || p.category === kind) && p.name.toLowerCase().includes(s),
    );
  }, [items, q, kind]);

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${toDelete.id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setItems((l) => l.filter((p) => p.id !== toDelete.id));
        setToast("Buket dihapus.");
        router.refresh();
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

  return (
    <section>
      <div className="lb-dhead">
        <h1>Katalog</h1>
        <Link className="lb-btn lb-btn--fill" href="/dashboard/tambah">Tambah buket</Link>
      </div>

      <div className="lb-tools">
        <input className="lb-in" type="search" placeholder="Cari nama buket" aria-label="Cari nama buket" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="lb-sel" aria-label="Filter jenis" value={kind} onChange={(e) => setKind(e.target.value)}>
          <option>Semua jenis</option>
          {CATEGORIES.map((k) => (<option key={k} value={k}>{LABEL[k] || k}</option>))}
        </select>
      </div>

      {error ? (
        <div className="lb-state">
          <b>Katalog belum bisa dimuat.</b>
          <button type="button" className="lb-btn lb-btn--out" onClick={() => router.refresh()}>Coba lagi</button>
        </div>
      ) : (
        <>
          <div className="lb-rh" aria-hidden="true">
            <span /><span>Nama</span><span>Jenis</span><span>Harga</span><span />
          </div>
          {filtered.map((p) => (
            <div className="lb-row" key={p.id}>
              <div className="lb-th"><Image src={p.image} alt="" fill sizes="48px" /></div>
              <div className="lb-nm" title={p.name}>{p.name}</div>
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

      <EditProductModal isOpen={!!editing} product={editing} onClose={() => setEditing(null)} />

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

      {toast && (
        <div role="status" style={{ position: "fixed", left: "50%", bottom: 24, transform: "translateX(-50%)", zIndex: 60, background: "#131b45", color: "#fff", borderRadius: 999, padding: "12px 22px", boxShadow: "0 12px 30px rgba(19,27,69,.4)", maxWidth: "calc(100% - 24px)" }}>
          {toast}
        </div>
      )}
    </section>
  );
}
