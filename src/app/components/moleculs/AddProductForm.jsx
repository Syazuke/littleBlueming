"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { CATEGORIES } from "@/app/libs/format";

// Form tambah buket. Ditampilkan di dalam dashboard (/dashboard#tambah).
export default function AddProductForm({ onAdded }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Artificial");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setErrors((x) => ({ ...x, image: "" }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    const err = {};
    if (!name.trim()) err.name = "Isi nama buket dulu.";
    if (price === "" || isNaN(price) || Number(price) < 0)
      err.price = "Isi harga dengan angka, misalnya 45000.";
    if (!image) err.image = "Pilih foto buket dulu.";
    setErrors(err);
    if (Object.keys(err).length) return;

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("price", price);
      formData.append("image", image);
      formData.append("category", category);

      const response = await fetch("/api/products", { method: "POST", body: formData });
      const data = await response.json();

      if (response.ok) {
        setName("");
        setPrice("");
        setImage(null);
        setPreview(null);
        onAdded?.();
      } else {
        setFormError(data.error || "Gagal menambah buket.");
      }
    } catch {
      setFormError("Koneksi bermasalah saat mengunggah. Coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="lb-center">
      <div className="lb-pagehead">
        <h1>Tambah buket</h1>
        <p className="lb-muted">Isi detailnya dan unggah fotonya. Buket langsung muncul di katalog.</p>
      </div>
      <div className="lb-card">
        {formError && <div className="lb-alert" role="alert">{formError}</div>}

        <form onSubmit={handleSave} noValidate>
          <div className={`lb-fld ${errors.name ? "is-err" : ""}`}>
            <label htmlFor="u-name">Nama buket</label>
            <input id="u-name" className="lb-in" value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Buket Mawar Merah" autoComplete="off" />
            <div className="lb-msg">{errors.name}</div>
          </div>

          <div className="lb-fld">
            <label htmlFor="u-cat">Jenis</label>
            <select id="u-cat" className="lb-sel" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
          </div>

          <div className={`lb-fld ${errors.price ? "is-err" : ""}`}>
            <label htmlFor="u-price">Harga (Rp)</label>
            <input id="u-price" className="lb-in" type="number" inputMode="numeric" min="0" step="500" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Contoh: 150000" />
            <div className="lb-msg">{errors.price}</div>
          </div>

          <div className={`lb-fld ${errors.image ? "is-err" : ""}`}>
            <span className="lb-lbl">Foto buket</span>
            <label className="lb-file">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" x2="12" y1="3" y2="15" />
              </svg>
              <b>{image ? "Ganti foto" : "Pilih foto dari perangkat"}</b>
              <span>{image ? image.name : "PNG, WEBP, JPG, atau JPEG"}</span>
              <input type="file" accept="image/*" onChange={handleImageChange} />
            </label>
            <div className="lb-msg">{errors.image}</div>
            {preview && (
              <div className="lb-preview">
                <Image src={preview} alt="Pratinjau foto buket" fill sizes="128px" unoptimized />
              </div>
            )}
          </div>

          <button className="lb-submit" type="submit" disabled={isLoading}>
            {isLoading ? "Mengunggah…" : "Unggah buket ke katalog"}
          </button>
        </form>
      </div>
    </section>
  );
}
