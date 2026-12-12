"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ADMIN_EMAIL, CATEGORIES } from "@/app/libs/format";

export default function AddProductPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Artificial");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (status !== "loading" && (!session || session.user?.email !== ADMIN_EMAIL)) {
      router.push("/");
    }
  }, [session, status, router]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  if (status === "loading" || !session) {
    return (
      <main className="lb-upload">
        <div className="lb-wrap"><p className="lb-muted">Memeriksa akses…</p></div>
      </main>
    );
  }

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
        router.push("/dashboard#katalog");
        router.refresh();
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
    <main className="lb-upload">
      <div className="lb-wrap">
        <Link className="lb-back lb-muted" href="/dashboard#katalog" style={{ opacity: 1 }}>
          Kembali ke dashboard
        </Link>
        <div className="lb-card">
          <h1>Tambah buket baru</h1>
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
                <b>Pilih foto dari perangkat</b>
                <span>PNG, WEBP, JPG, atau JPEG</span>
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
      </div>
    </main>
  );
}
