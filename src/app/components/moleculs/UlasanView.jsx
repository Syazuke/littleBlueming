"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Stars from "../atoms/Stars";
import { useToast } from "../atoms/ToastProvider";
import { LIMITS, countWords, limitWords, validateReview } from "@/app/libs/reviewRules";

const FILTERS = [
  { id: "semua", label: "Semua" },
  { id: "menunggu", label: "Menunggu", status: "pending" },
  { id: "tampil", label: "Tampil", status: "published" },
];

export default function UlasanView({ reviews, error, initialFilter = "semua" }) {
  const router = useRouter();
  const toast = useToast();
  const [items, setItems] = useState(reviews);
  const [filter, setFilter] = useState(FILTERS.some((f) => f.id === initialFilter) ? initialFilter : "semua");
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  // edit
  const editRef = useRef(null);
  const delRef = useRef(null);
  const [f, setF] = useState({ name: "", context: "", message: "", rating: 0 });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  useEffect(() => setItems(reviews), [reviews]);

  useEffect(() => {
    const d = editRef.current;
    if (!d) return;
    if (editing && !d.open) d.showModal();
    if (!editing && d.open) d.close();
  }, [editing]);

  useEffect(() => {
    const d = delRef.current;
    if (!d) return;
    if (toDelete && !d.open) d.showModal();
    if (!toDelete && d.open) d.close();
  }, [toDelete]);

  const counts = useMemo(
    () => ({
      semua: items.length,
      menunggu: items.filter((r) => r.status === "pending").length,
      tampil: items.filter((r) => r.status === "published").length,
    }),
    [items],
  );

  const shown = useMemo(() => {
    const st = FILTERS.find((x) => x.id === filter)?.status;
    return st ? items.filter((r) => r.status === st) : items;
  }, [items, filter]);

  function openEdit(r) {
    setF({ name: r.name, context: r.context || "", message: r.message, rating: r.rating || 0 });
    setErrors({});
    setFormError("");
    setEditing(r);
  }

  const edit = (k, v) => {
    setF((x) => ({ ...x, [k]: v }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));
  };

  async function call(url, init) {
    const res = await fetch(url, init);
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  }

  async function toggle(r) {
    const status = r.status === "published" ? "pending" : "published";
    setBusy(true);
    try {
      const { ok, data } = await call(`/api/reviews/${r.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (ok) {
        setItems((l) => l.map((x) => (x.id === r.id ? { ...x, status } : x)));
        toast.success(status === "published" ? "Ulasan ditampilkan di website." : "Ulasan disembunyikan.");
        router.refresh();
      } else toast.error(data.error || "Gagal mengubah status ulasan.");
    } catch {
      toast.error("Koneksi bermasalah.");
    } finally {
      setBusy(false);
    }
  }

  async function save(e) {
    e.preventDefault();
    setFormError("");
    const { values, errors: err } = validateReview(f);
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    try {
      const { ok, data } = await call(`/api/reviews/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      if (ok) {
        setItems((l) => l.map((x) => (x.id === editing.id ? { ...x, ...values } : x)));
        setEditing(null);
        toast.success("Ulasan diperbarui.");
        router.refresh();
      } else {
        if (data.fields) setErrors(data.fields);
        setFormError(data.error || "Gagal menyimpan perubahan.");
      }
    } catch {
      setFormError("Koneksi bermasalah. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!toDelete) return;
    setBusy(true);
    try {
      const { ok, data } = await call(`/api/reviews/${toDelete.id}`, { method: "DELETE" });
      if (ok) {
        setItems((l) => l.filter((x) => x.id !== toDelete.id));
        toast.success("Ulasan dihapus.");
        router.refresh();
      } else toast.error(data.error || "Gagal menghapus ulasan.");
    } catch {
      toast.error("Koneksi bermasalah. Ulasan belum dihapus.");
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  }

  return (
    <section>
      <div className="lb-dhead">
        <h1>Ulasan</h1>
      </div>
      <p className="lb-hint">Ulasan dari pelanggan. Ulasan baru tampil di website setelah kamu menampilkannya.</p>

      {error ? (
        <div className="lb-state">
          <b>Ulasan belum bisa dimuat.</b>
          Pastikan tabel <code className="lb-code">Review</code> sudah dibuat (jalankan{" "}
          <code className="lb-code">npx prisma db push</code>), lalu muat ulang halaman.
        </div>
      ) : (
        <>
          <div className="lb-fchips" role="group" aria-label="Filter ulasan">
            {FILTERS.map((x) => (
              <button key={x.id} type="button" aria-pressed={filter === x.id} onClick={() => setFilter(x.id)}>
                {x.label} <span>{counts[x.id]}</span>
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <div className="lb-state">
              <b>{items.length === 0 ? "Belum ada ulasan." : "Tidak ada ulasan di sini."}</b>
              {items.length === 0
                ? "Ulasan dari pelanggan akan muncul di sini."
                : "Pilih filter lain untuk melihat ulasan lainnya."}
            </div>
          ) : (
            shown.map((r) => (
              <article className="lb-rv" key={r.id}>
                <div className="lb-rv-head">
                  <div className="lb-rv-who" title={r.context ? `${r.name}, ${r.context}` : r.name}>
                    <b>{r.name}</b>
                    {r.context && <span className="lb-muted">, {r.context}</span>}
                  </div>
                  <span className={`lb-chip lb-chip--${r.status}`}>{r.status === "published" ? "Tampil" : "Menunggu"}</span>
                </div>
                <Stars value={r.rating} />
                <p className="lb-rv-msg">“{r.message}”</p>
                <div className="lb-rv-foot">
                  <span className="lb-muted">{r.dateLabel}</span>
                  <div className="lb-ac">
                    <button type="button" onClick={() => toggle(r)} disabled={busy}>
                      {r.status === "published" ? "Sembunyikan" : "Tampilkan"}
                    </button>
                    <button type="button" onClick={() => openEdit(r)}>Ubah</button>
                    <button type="button" className="lb-del" onClick={() => setToDelete(r)}>Hapus</button>
                  </div>
                </div>
              </article>
            ))
          )}
        </>
      )}

      <dialog ref={editRef} className="lb-dlg lb-dlg--wide" aria-labelledby="ed-title" onClose={() => setEditing(null)}>
        <form className="lb-dlg-body" onSubmit={save} noValidate>
          <h2 id="ed-title">Ubah ulasan</h2>
          {formError && <div className="lb-alert" role="alert">{formError}</div>}
          <div className={`lb-fld ${errors.name ? "is-err" : ""}`}>
            <label htmlFor="ed-name">Nama</label>
            <input id="ed-name" className="lb-in" value={f.name} onChange={(e) => edit("name", e.target.value)} />
            <div className="lb-msg">{errors.name}</div>
          </div>
          <div className={`lb-fld ${errors.context ? "is-err" : ""}`}>
            <label htmlFor="ed-ctx">Keperluan</label>
            <input id="ed-ctx" className="lb-in" value={f.context} onChange={(e) => edit("context", e.target.value)} placeholder="Contoh: beli buket untuk wisuda" />
            <div className="lb-msg">{errors.context}</div>
          </div>
          <div className={`lb-fld ${errors.rating ? "is-err" : ""}`}>
            <label htmlFor="ed-rate">Penilaian</label>
            <select id="ed-rate" className="lb-sel" value={f.rating} onChange={(e) => edit("rating", Number(e.target.value))}>
              <option value={0}>Tanpa penilaian</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} bintang</option>
              ))}
            </select>
          </div>
          <div className={`lb-fld ${errors.message ? "is-err" : ""}`}>
            <label htmlFor="ed-msg">Ulasan <span className="lb-muted">(maksimal {LIMITS.maxWords} kata)</span></label>
            <textarea id="ed-msg" className="lb-in" rows={2} value={f.message} onChange={(e) => edit("message", limitWords(e.target.value))} />
            <div className="lb-msg lb-msg--split">
              <span>{errors.message}</span>
              <span className="lb-muted">{countWords(f.message)}/{LIMITS.maxWords} kata</span>
            </div>
          </div>
          <div className="lb-dlg-act">
            <button type="button" className="lb-btn lb-btn--out" onClick={() => setEditing(null)} disabled={busy}>Batal</button>
            <button type="submit" className="lb-btn lb-btn--fill" disabled={busy}>
              {busy && <span className="lb-spin" aria-hidden="true" />}
              {busy ? "Menyimpan…" : "Simpan"}
            </button>
          </div>
        </form>
      </dialog>

      <dialog ref={delRef} className="lb-dlg" onClose={() => setToDelete(null)} aria-labelledby="rd-title">
        <div className="lb-dlg-body">
          <h2 id="rd-title">Hapus ulasan dari {toDelete?.name}?</h2>
          <p className="lb-muted">Ulasan ini dihapus dari website dan tidak bisa dikembalikan.</p>
          <div className="lb-dlg-act" style={{ marginTop: 20 }}>
            <button type="button" className="lb-btn lb-btn--out" onClick={() => setToDelete(null)} disabled={busy}>Batal</button>
            <button type="button" className="lb-btn lb-btn--danger" onClick={remove} disabled={busy}>
              {busy ? "Menghapus…" : "Hapus ulasan"}
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
