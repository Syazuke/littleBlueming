"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import ProductCard from "../atoms/ProductCard";
import EditProductModal from "../atoms/EditProductModal";
import { CtaBand } from "./CtaBand";
import { ADMIN_EMAIL, CATEGORIES } from "@/app/libs/format";

const KINDS = ["Semua", ...CATEGORIES];
const LABEL = { Uang: "Buket uang" };

export default function ProductBrowser({ products, error, initialCategory = "Semua" }) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.email === ADMIN_EMAIL;

  const [category, setCategory] = useState(
    KINDS.includes(initialCategory) ? initialCategory : "Semua",
  );
  const [sort, setSort] = useState("def");
  const [editing, setEditing] = useState(null);

  const list = useMemo(() => {
    const l = products.filter((p) => category === "Semua" || p.category === category);
    if (sort === "asc") l.sort((a, b) => a.price - b.price);
    if (sort === "desc") l.sort((a, b) => b.price - a.price);
    return l;
  }, [products, category, sort]);

  return (
    <main>
      <header className="lb-top lb-top--page">
        <div className="lb-wrap lb-hero">
          <Link className="lb-back" href="/">
            Kembali ke beranda
          </Link>
          <h1>Semua buket</h1>
          <p>Pilih yang kamu suka, lalu lanjut chat di WhatsApp. Nama buketnya otomatis terisi.</p>
          {isAdmin && (
            <div className="lb-btns" style={{ marginTop: 22 }}>
              <Link className="lb-btn lb-btn--white" href="/dashboard#tambah">
                Tambah buket
              </Link>
              <Link className="lb-btn lb-btn--line" href="/dashboard">
                Buka dashboard
              </Link>
            </div>
          )}
        </div>
      </header>

      <div className="lb-wrap">
        <div className="lb-bar" id="produk">
          <div className="lb-chips" role="group" aria-label="Filter jenis buket">
            {KINDS.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={k === category}
                onClick={() => setCategory(k)}
              >
                {LABEL[k] || k}
              </button>
            ))}
          </div>
          <select
            className="lb-sort"
            aria-label="Urutkan buket"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="def">Terbaru</option>
            <option value="asc">Harga terendah</option>
            <option value="desc">Harga tertinggi</option>
          </select>
        </div>

        {error ? (
          <div className="lb-state">
            <b>Katalog belum bisa dimuat.</b>
            Muat ulang halaman, atau chat kami lewat WhatsApp untuk melihat buket terbaru.
          </div>
        ) : (
          <>
            <p className="lb-count" aria-live="polite">
              {list.length > 0
                ? `Menampilkan ${list.length} dari ${products.length} buket`
                : ""}
            </p>
            {list.length > 0 ? (
              <div className="lb-prods lb-prods--all">
                {list.map((p) => (
                  <ProductCard key={p.id} item={p} isAdmin={isAdmin} onEdit={setEditing} />
                ))}
              </div>
            ) : (
              <div className="lb-state">
                <b>Belum ada buket di jenis ini.</b>
                Pilih jenis lain, atau chat kami untuk buket custom sesuai seleramu.
              </div>
            )}
          </>
        )}

        <CtaBand
          title="Tidak ketemu yang pas?"
          text="Ceritakan tema dan budget-mu, kami rangkai buket custom untukmu."
          label="Konsultasi lewat WhatsApp"
        />
      </div>

      <EditProductModal
        isOpen={!!editing}
        product={editing}
        onClose={() => setEditing(null)}
      />
    </main>
  );
}
