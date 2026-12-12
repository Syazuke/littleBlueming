"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/app/libs/format";

export default function EditProductModal({ isOpen, onClose, product, onSaved }) {
  const dlg = useRef(null);
  const router = useRouter();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Artificial");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name || "");
      setPrice(product.price ?? "");
      setCategory(product.category || "Artificial");
      setErrors({});
      setFormError("");
    }
  }, [product]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);

  async function handleSave(e) {
    e.preventDefault();
    const err = {};
    if (!name.trim()) err.name = "Isi nama buket dulu.";
    if (price === "" || isNaN(price) || Number(price) < 0)
      err.price = "Isi harga dengan angka, misalnya 45000.";
    setErrors(err);
    if (Object.keys(err).length) return;

    setIsLoading(true);
    setFormError("");
    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), price, category }),
      });
      const data = await response.json();
      if (response.ok) {
        onClose();
        onSaved?.();
        router.refresh();
      } else {
        setFormError(data.error || "Gagal menyimpan perubahan.");
      }
    } catch {
      setFormError("Koneksi bermasalah. Coba simpan lagi.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <dialog
      ref={dlg}
      className="lb-dlg"
      aria-labelledby="edit-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dlg.current) onClose();
      }}
    >
      <form className="lb-dlg-body" onSubmit={handleSave} noValidate>
        <h2 id="edit-title">Ubah buket</h2>
        {formError && <div className="lb-alert" role="alert">{formError}</div>}

        <div className={`lb-fld ${errors.name ? "is-err" : ""}`}>
          <label htmlFor="e-name">Nama buket</label>
          <input id="e-name" className="lb-in" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          <div className="lb-msg">{errors.name}</div>
        </div>
        <div className={`lb-fld ${errors.price ? "is-err" : ""}`}>
          <label htmlFor="e-price">Harga (Rp)</label>
          <input id="e-price" className="lb-in" type="number" inputMode="numeric" min="0" step="500" value={price} onChange={(e) => setPrice(e.target.value)} />
          <div className="lb-msg">{errors.price}</div>
        </div>
        <div className="lb-fld">
          <label htmlFor="e-cat">Jenis</label>
          <select id="e-cat" className="lb-sel" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {product?.image && (
          <div className="lb-thumb">
            <Image src={product.image} alt="" width={48} height={48} />
            <span>Foto tidak bisa diganti di sini. Untuk foto baru, tambahkan buket baru.</span>
          </div>
        )}

        <div className="lb-dlg-act">
          <button type="button" className="lb-btn lb-btn--out" onClick={onClose} disabled={isLoading}>Batal</button>
          <button type="submit" className="lb-btn lb-btn--fill" disabled={isLoading}>
            {isLoading ? "Menyimpan…" : "Simpan"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
